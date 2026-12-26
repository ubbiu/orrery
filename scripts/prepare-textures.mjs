// Turns the files in textures-src/ into web-sized textures in public/textures/.
// Any file that is missing gets a generated placeholder instead (see placeholders.mjs).
// Maps become KTX2, which stays compressed in graphics memory. Three kinds stay WebP: the opening view, because
// it is a smaller download and needs no unpacker, so the page is ready sooner; thumbnails; and Saturn's ring.
// Run with: npm run textures
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { Worker } from "node:worker_threads";
import sharp from "sharp";

const root = join(import.meta.dirname, "..");
const SRC = join(root, "textures-src");
const OUT = join(root, "public", "textures");
mkdirSync(OUT, { recursive: true });

const FILES = {
  "earth-day": { src: "8k_earth_daymap.jpg", q: 82, group: "earth" },
  "earth-night": { src: "8k_earth_nightmap.jpg", q: 80, grey: true, group: "earth" },
  "earth-clouds": { src: "8k_earth_clouds.jpg", q: 80, grey: true, group: "earth" },
  "earth-normal": { src: "8k_earth_normal_map.tif", q: 90, group: "earth" },
  "earth-ocean": { src: "8k_earth_specular_map.tif", q: 75, grey: true, group: "earth" },
  "milky-way": { src: "8k_stars_milky_way.jpg", q: 80, group: "sky" },
  sun: { src: "2k_sun.jpg", q: 82, grey: true, group: "sun" },
  mercury: { src: "8k_mercury.jpg", q: 82, group: "mercury" },
  "venus-clouds": { src: "4k_venus_atmosphere.jpg", q: 82, group: "venus" },
  // Radar's view of the ground, shown when a hotspot parts the clouds.
  "venus-surface": { src: "2k_venus_surface.jpg", q: 80, group: "venus" },
  moon: { src: "2k_moon.jpg", q: 80, group: "moon" },
  mars: { src: "8k_mars.jpg", q: 82, group: "mars" },
  jupiter: { src: "8k_jupiter.jpg", q: 84, group: "jupiter" },
  saturn: { src: "8k_saturn.jpg", q: 86, group: "saturn" },
  // A single line of pixels from the inner edge to the outer, with transparency.
  "saturn-ring": { src: "8k_saturn_ring_alpha.png", strip: true, group: "saturn" },
  uranus: { src: "2k_uranus.jpg", q: 88, group: "uranus" },
  neptune: { src: "2k_neptune.jpg", q: 86, group: "neptune" },
};
const SIZES = { "2k": 2048, "4k": 4096 };
// Thumbnails for the closing view, where every world is on screen but tiny.
const MINI = 256;

// Packing is slow, so it is shared between half of the processor's cores.
const idle = [];
const queue = [];
const workers = Array.from({ length: Math.max(1, Math.min(6, availableParallelism() >> 1)) }, () =>
  // The encoder prints pages of detail; stdout: true keeps it off the screen.
  new Worker(join(import.meta.dirname, "encode-ktx2.mjs"), { stdout: true }),
);
idle.push(...workers);
function next() {
  while (idle.length && queue.length) {
    const worker = idle.pop();
    const { job, resolve, reject } = queue.shift();
    const done = (settle) => (value) => {
      worker.removeAllListeners("message").removeAllListeners("error");
      idle.push(worker);
      settle(value);
      next();
    };
    worker.once("message", done(resolve)).once("error", done(reject));
    worker.postMessage(job);
  }
}
const pack = (job) => new Promise((resolve, reject) => { queue.push({ job, resolve, reject }); next(); });

const placeholders = {};
const generate = (group) =>
  (placeholders[group] ??= new Promise((resolve, reject) => {
    const worker = new Worker(join(import.meta.dirname, "placeholders.mjs"), { workerData: group });
    worker.once("message", resolve);
    worker.once("error", reject);
  }));

const entries = await Promise.all(
  Object.entries(FILES).map(async ([name, f]) => {
    const src = join(SRC, f.src);
    const real = existsSync(src);
    const entry = { placeholder: !real, files: {} };
    const write = async (label, img) => {
      const webp = f.strip || label === "mini" || f.group === "earth" || f.group === "sky";
      const file = `${name}-${label}.${webp ? "webp" : "ktx2"}`;
      if (f.grey) img = img.greyscale();
      if (webp) await img.webp(f.strip ? { lossless: true, exact: true } : { quality: f.q, smartSubsample: true, effort: 5 }).toFile(join(OUT, file));
      else {
        const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
        // The encoder wants four channels, whatever the picture has.
        const rgba = new Uint8Array(info.width * info.height * 4).fill(255);
        for (let i = 0, c = info.channels; i * c < data.length; i++)
          for (let k = 0; k < 3; k++) rgba[i * 4 + k] = data[i * c + (c < 3 ? 0 : k)];
        writeFileSync(join(OUT, file), await pack({ data: rgba, width: info.width, height: info.height, quality: 200, colour: !f.grey }));
      }
      // The version changes the address, so browsers never show an outdated file.
      const bytes = statSync(join(OUT, file)).size;
      entry.files[label] = { url: `/textures/${file}?v=${bytes}`, bytes };
    };
    const fit = (img, w) => img.resize(w, f.strip ? 4 : w / 2, { fit: "fill" });
    if (real) {
      const { width } = await sharp(src, { limitInputPixels: false }).metadata();
      const open = () => {
        const img = sharp(src, { limitInputPixels: false }).toColourspace("srgb");
        return f.strip ? img.ensureAlpha() : img.removeAlpha();
      };
      await write("mini", fit(open(), MINI));
      for (const [label, w] of Object.entries(SIZES))
        if (label === "2k" || width >= w)
          await write(label, fit(open(), w));
    } else {
      const { data, ...raw } = (await generate(f.group))[name];
      await write("mini", fit(sharp(data, { raw }), MINI));
      await write("2k", sharp(data, { raw }));
    }
    entry.files["4k"] ??= entry.files["2k"];
    console.log(`${real ? "converted  " : "placeholder"}  ${name}  ${Object.entries(entry.files).map(([k, v]) => `${k} ${(v.bytes / 1024).toFixed(0)} KB`).join("  ")}`);
    return [name, entry];
  }),
);
await Promise.all(workers.map((w) => w.terminate()));
// Clear out maps from earlier runs that nothing points to any more.
const used = new Set(entries.flatMap(([, e]) => Object.values(e.files).map((f) => f.url.slice("/textures/".length).split("?")[0])));
for (const file of readdirSync(OUT)) if (/-(mini|2k|4k)\.(webp|ktx2)$/.test(file) && !used.has(file)) rmSync(join(OUT, file));
writeFileSync(join(root, "lib", "texture-manifest.json"), JSON.stringify(Object.fromEntries(entries), null, 2) + "\n");
