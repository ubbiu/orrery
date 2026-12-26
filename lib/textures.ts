import * as THREE from "three";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { BASE } from "./base";
import manifest from "./texture-manifest.json";

export type TextureName = keyof typeof manifest;
export type TextureSize = "mini" | "2k" | "4k";

/** Needed before the opening view can show. Everything else loads on approach. */
const OPENING = ["earth-day", "earth-night", "earth-clouds", "earth-normal", "earth-ocean", "milky-way"] as const;
export type TextureSet = Record<(typeof OPENING)[number], THREE.Texture>;

const SINGLE_CHANNEL: TextureName[] = ["earth-night", "earth-clouds", "earth-ocean", "sun"];
const DATA: TextureName[] = [...SINGLE_CHANNEL, "earth-normal"];

/** Unpacks KTX2 off the main thread, into whichever compressed format this graphics card reads. */
let unpacker: KTX2Loader | undefined;
function getUnpacker() {
  if (unpacker) return unpacker;
  const gl = document.createElement("canvas").getContext("webgl2")!;
  // Only the list of formats is needed, so this can start before the scene has a renderer.
  const extensions = { has: (name: string) => gl.getExtension(name) !== null, get: (name: string) => gl.getExtension(name) };
  unpacker = new KTX2Loader().setWorkerLimit(2).detectSupport({ extensions } as unknown as THREE.WebGLRenderer);
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  // Fetched alongside the first maps, not after them.
  void (unpacker as unknown as { init(): Promise<void> }).init();
  return unpacker;
}

/** Downloads one texture, reporting each chunk as it arrives. If that fails, tries once more past the browser's cache. */
export async function loadTexture(name: TextureName, size: TextureSize, signal: AbortSignal, onBytes?: (count: number) => void) {
  try {
    return await download(name, size, signal, "default", onBytes);
  } catch (error) {
    if (signal.aborted) throw error;
    return download(name, size, signal, "reload", onBytes);
  }
}

async function download(
  name: TextureName,
  size: TextureSize,
  signal: AbortSignal,
  cache: RequestCache,
  onBytes?: (count: number) => void,
): Promise<THREE.Texture> {
  const { url } = manifest[name].files[size];
  const packed = url.includes(".ktx2");
  if (packed) getUnpacker();
  const res = await fetch(BASE + url, { signal, cache });
  if (!res.ok || !res.body) throw new Error(`Texture ${name} failed: ${res.status}`);
  const reader = res.body.getReader();
  const chunks: BlobPart[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value as Uint8Array<ArrayBuffer>);
    onBytes?.(value.length);
  }
  if (packed) {
    const buffer = await new Blob(chunks).arrayBuffer();
    const t = await new Promise<THREE.Texture>((resolve, reject) => void getUnpacker().parse(buffer, resolve, reject));
    if (signal.aborted) {
      t.dispose();
      throw signal.reason;
    }
    t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.colorSpace = DATA.includes(name) ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  }
  const image = await createImageBitmap(new Blob(chunks, { type: "image/webp" }), {
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  });
  if (signal.aborted) {
    image.close();
    throw new DOMException("Cancelled", "AbortError");
  }
  const t = new THREE.Texture(image);
  // Bitmaps can't be flipped on upload in every browser, so the shaders flip v instead.
  t.flipY = false;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (!DATA.includes(name)) t.colorSpace = THREE.SRGBColorSpace;
  // One channel instead of four: a quarter of the graphics memory.
  if (SINGLE_CHANNEL.includes(name)) t.format = THREE.RedFormat;
  t.needsUpdate = true;
  return t;
}

/** Downloads the opening scene, reporting real bytes received. */
export async function loadOpening(
  size: TextureSize,
  onProgress: (fraction: number) => void,
  signal: AbortSignal,
): Promise<TextureSet> {
  const total = OPENING.reduce((sum, n) => sum + manifest[n].files[size].bytes, 0);
  let received = 0;
  const entries = await Promise.all(
    OPENING.map(async (name) => {
      const texture = await loadTexture(name, size, signal, (count) => {
        received += count;
        onProgress(Math.min(1, received / total));
      });
      return [name, texture] as const;
    }),
  );
  return Object.fromEntries(entries) as TextureSet;
}

export function disposeTexture(t: THREE.Texture) {
  t.dispose();
  if (t.image instanceof ImageBitmap) t.image.close();
}
export const disposeTextures = (set: TextureSet) => Object.values(set).forEach(disposeTexture);
