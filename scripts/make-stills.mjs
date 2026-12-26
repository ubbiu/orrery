// Photographs every stop of the 3D scene for browsers that can't draw it.
// Run "npm run build" first, then "npm run stills". Needs Edge or Chrome, and takes about a minute.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const root = join(import.meta.dirname, "..");
const OUT = join(root, "public", "stills");
const PORT = 3177;
const SHAPES = [["wide", 1600, 1000], ["tall", 900, 1600]];
const BROWSERS = [
  process.env.BROWSER_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];
const program = BROWSERS.find((p) => p && existsSync(p));
if (!program) throw new Error("No Edge or Chrome found. Set BROWSER_PATH to its location.");
mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(check, what) {
  for (let i = 0; i < 40; i++) {
    try {
      const value = await check();
      if (value) return value;
    } catch {}
    await sleep(250);
  }
  throw new Error(`Gave up waiting for ${what}.`);
}

const server = spawn(process.execPath, [join(root, "node_modules/next/dist/bin/next"), "start", "-p", String(PORT)], { cwd: root, stdio: "ignore" });
async function photograph([shape, width, height], debug) {
  const profile = mkdtempSync(join(tmpdir(), "orrery-"));
  const app = spawn(program, ["--headless=new", `--remote-debugging-port=${debug}`, `--user-data-dir=${profile}`, "--no-first-run", "--disable-extensions", "--disable-sync", "--disable-features=msImplicitSignin,msEdgeSync", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
  try {
    const page = await until(async () => (await (await fetch(`http://127.0.0.1:${debug}/json/list`)).json()).find((t) => t.type === "page"), "the browser");
    const socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((r) => (socket.onopen = r));
    let id = 0;
    const waiting = new Map();
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      waiting.get(message.id)?.(message.result);
      waiting.delete(message.id);
    };
    const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); socket.send(JSON.stringify({ id, method, params })); });
    const run = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result.value;

    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
    // Reduced motion makes the camera cut straight to each stop's settled view.
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await send("Page.navigate", { url: `http://localhost:${PORT}/?still&quality=medium` });
    await until(() => run("!!document.querySelector('.is-ready')"), "the scene");
    await sleep(2500);
    const stops = await run("[...document.querySelectorAll('[data-stop]')].map((s) => s.id)");
    let last = "";
    for (const stop of stops) {
      // A page in the background stops drawing.
      await send("Page.bringToFront");
      await run(`document.getElementById("${stop}").scrollIntoView({ behavior: "instant" })`);
      // The view cuts, then the world's map arrives. The picture is ready once it differs from the last stop's
      // and has stopped changing.
      let data = "", same = 0;
      await until(async () => {
        await sleep(700);
        const shot = (await send("Page.captureScreenshot", { format: "png" })).data;
        const loaded = await run(`document.querySelector("[data-menu][aria-current]")?.dataset.menu === "${stop}" && performance.getEntriesByType("resource").every((e) => e.responseEnd > 0 && performance.now() - e.responseEnd > 900)`);
        same = loaded && shot === data && shot !== last ? same + 1 : 0;
        data = shot;
        return same >= 1;
      }, `a steady view of ${stop}`);
      last = data;
      const file = join(OUT, `${stop}-${shape}.webp`);
      await sharp(Buffer.from(data, "base64")).webp({ quality: 76, effort: 6 }).toFile(file);
      console.log(`${stop}-${shape}  ${Math.round(statSync(file).size / 1024)} KB`);
    }
    socket.close();
  } finally {
    app.kill();
    await sleep(500);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch {}
  }
}
try {
  await until(async () => (await fetch(`http://localhost:${PORT}/`)).ok, "the site (run npm run build first)");
  await Promise.all(SHAPES.map((shape, i) => photograph(shape, 9377 + i)));
} finally {
  server.kill();
}