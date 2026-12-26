// Builds the site as plain files in out/, ready for GitHub Pages: npm run build:pages
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

execFileSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
  stdio: "inherit",
  env: { ...process.env, PAGES_BASE: "/orrery" },
});
// Without this file GitHub Pages leaves out the _next folder.
writeFileSync("out/.nojekyll", "");
