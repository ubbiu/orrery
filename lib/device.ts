import type { TextureSize } from "./textures";

export type Quality = {
  tier: "low" | "medium" | "high";
  maxDpr: number;
  /** Upper limit on pixels drawn per frame, so big or dense screens stay smooth. */
  maxPixels: number;
  textures: TextureSize;
  segments: number;
  stars: number;
  effects: boolean;
  multisampling: number;
};

const LOW: Quality = { tier: "low", maxDpr: 1.5, maxPixels: 1.6e6, textures: "2k", segments: 72, stars: 3500, effects: false, multisampling: 0 };
const HIGH: Quality = { tier: "high", maxDpr: 2, maxPixels: 5.5e6, textures: "4k", segments: 144, stars: 9000, effects: true, multisampling: 4 };
const MEDIUM: Quality = { ...HIGH, tier: "medium", maxDpr: 1.25, maxPixels: 1.5e6, multisampling: 0 };

/** Test switches: ?quality=low, medium or high, ?webgl=off, ?still */
const param = (name: string) => new URLSearchParams(window.location.search).get(name);

export function pickQuality(): Quality {
  const forced = param("quality");
  if (forced === "low") return LOW;
  if (forced === "medium") return MEDIUM;
  if (forced === "high") return HIGH;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const modest =
    window.matchMedia("(pointer: coarse)").matches ||
    window.innerWidth < 768 ||
    memory <= 4 ||
    navigator.hardwareConcurrency <= 4;
  return modest ? LOW : hasIntegratedGraphics() ? MEDIUM : HIGH;
}

/** Graphics built into the processor, as in most thin laptops. Unknown cards count as integrated. */
function hasIntegratedGraphics() {
  const gl = document.createElement("canvas").getContext("webgl2", { powerPreference: "high-performance" });
  const info = gl?.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl?.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return !/NVIDIA|GeForce|RTX|Radeon (RX|Pro)|Apple M|Arc\b.*[AB]\d{3}/i.test(name);
}

export function hasWebGL(): boolean {
  if (param("webgl") === "off") return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

export const isStill = () => param("still") !== null;
