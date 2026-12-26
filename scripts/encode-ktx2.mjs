// Worker for prepare-textures.mjs: packs raw pixels into a KTX2 file that graphics cards can read directly.
import { parentPort } from "node:worker_threads";
import { encodeToKTX2 } from "ktx2-encoder";

parentPort.on("message", async ({ data, width, height, quality, colour }) => {
  const file = await encodeToKTX2(data, {
    isUASTC: false,
    qualityLevel: quality,
    compressionLevel: 2,
    generateMipmap: true,
    isPerceptual: colour,
    isSetKTX2SRGBTransferFunc: colour,
    imageDecoder: async () => ({ data, width, height }),
  });
  parentPort.postMessage(file);
});