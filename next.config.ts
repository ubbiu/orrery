import type { NextConfig } from "next";

// GitHub Pages serves the site from a folder named after the repository. See scripts/build-pages.mjs.
const base = process.env.PAGES_BASE ?? "";

const config: NextConfig = {
  reactStrictMode: true,
  turbopack: { root: import.meta.dirname },
  env: { NEXT_PUBLIC_BASE: base },
  ...(base && { output: "export", basePath: base }),
};
export default config;
