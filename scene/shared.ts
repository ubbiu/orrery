"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { current, STOPS, type BodyName } from "@/lib/journey";
import { disposeTexture, loadTexture, type TextureName, type TextureSize } from "@/lib/textures";

// Lighting is worked out in each mesh's own space, so sun and camera are passed in that space.
export const vertex = /* glsl */ `
  varying vec3 vPos;
  varying vec2 vUv;
  void main() {
    vPos = position;
    vUv = vec2(uv.x, 1.0 - uv.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
export const output = /* glsl */ `
  // One invalid pixel would be spread over the whole picture by the glow, turning it black.
  gl_FragColor = clamp(gl_FragColor, 0.0, 100.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;
export const noise = /* glsl */ `
  float hash(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float value(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float s = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { s += a * value(p); a *= 0.5; p = p * 2.03 + 7.1; }
    return s / 0.9375;
  }
`;

export const lightUniforms = () => ({ uSun: { value: new THREE.Vector3() }, uEye: { value: new THREE.Vector3() } });

/** Passes the camera and the Sun, which sits at the centre of the scene, into a mesh's own space. */
export function aimLight(mesh: THREE.Mesh, camera: THREE.Camera) {
  mesh.updateWorldMatrix(true, false);
  const { uEye, uSun } = (mesh.material as THREE.ShaderMaterial).uniforms;
  mesh.worldToLocal(uEye.value.copy(camera.position));
  mesh.worldToLocal(uSun.value.set(0, 0, 0)).normalize();
}

export type AirLook = { day: string; dusk: string; /** Shell size in planet radii. */ reach: number; /** How fast it thins out. */ fall: number; strength: number };

/** The halo: brightness falls away with the height at which the line of sight passes the planet. */
export function airMaterial({ day, dusk, reach, fall, strength }: AirLook) {
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun, uEye, uDay, uDusk;
      uniform float uReach, uFall, uStrength;
      varying vec3 vPos;
      void main() {
        vec3 ray = normalize(vPos - uEye);
        vec3 nearest = uEye - ray * dot(uEye, ray);
        float r = length(nearest);
        float h = max(r - 1.0, 0.0);
        float height = dot(nearest / max(r, 1e-4), uSun);
        float glow = exp(-h * uFall) * 0.95 + exp(-h * uFall * 0.32) * 0.2;
        glow *= smoothstep(-0.32, 0.45, height) * smoothstep(uReach - 1.0, (uReach - 1.0) * 0.38, h);
        vec3 col = mix(uDusk, uDay, smoothstep(-0.22, 0.16, height));
        gl_FragColor = vec4(col * glow * uStrength, 1.0);
        ${output}
      }
    `,
    uniforms: {
      ...lightUniforms(),
      uDay: { value: new THREE.Color().setStyle(day, THREE.LinearSRGBColorSpace) },
      uDusk: { value: new THREE.Color().setStyle(dusk, THREE.LinearSRGBColorSpace) },
      uReach: { value: reach },
      uFall: { value: fall },
      uStrength: { value: strength },
    },
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
}

/**
 * Loads a body's texture as the journey approaches it and frees it once well past.
 * In the closing view, where every world is tiny, a thumbnail takes its place.
 * The material shows a plain colour until then, and fades to the map through uMix.
 */
export function useMap(material: Pick<THREE.ShaderMaterial, "uniforms"> | undefined, body: BodyName, name: TextureName, size: TextureSize, still: boolean, thumbnail = true) {
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  // The opening view brings its own textures, and the closing one uses thumbnails.
  const stops = useMemo(() => STOPS.flatMap((s, i) => (i && !s.closing && s.body === body ? [i] : [])), [body]);
  const slot = useRef<Slot>({ failed: [] });

  useEffect(() => {
    const s = slot.current;
    return () => {
      s.abort?.abort();
      if (s.texture) disposeTexture(s.texture);
      slot.current = { failed: [] };
    };
  }, [name, size]);

  useFrame((_, delta) => {
    // The first frames come first: no other world's map competes with them.
    if (!material || current.warming) return;
    const s = slot.current;
    const at = current.time / 2;
    const away = Math.min(...stops.map((i) => Math.abs(i + 0.25 - at)));
    const { uMap, uMix } = material.uniforms;

    let want: TextureSize | undefined;
    if (away < 1.4 || (s.level === size && away < 2.4)) want = size;
    else if (thumbnail && at > STOPS.length - 2) want = "mini";

    if (!want) {
      s.abort?.abort();
      s.abort = s.pending = undefined;
      if (s.texture) {
        uMix.value = 0;
        uMap.value = null;
        disposeTexture(s.texture);
        s.texture = s.level = undefined;
      }
    } else if (want !== s.level && want !== s.pending && !s.failed.includes(want)) {
      const level = want;
      s.abort?.abort();
      const abort = (s.abort = new AbortController());
      s.pending = level;
      loadTexture(name, level, abort.signal)
        .then((texture) => {
          if (s.texture) disposeTexture(s.texture);
          s.texture = texture;
          s.level = level;
          uMap.value = texture;
          // Sent to the graphics card now, not in the middle of the flight.
          gl.initTexture(texture);
          if (still) uMix.value = 1;
          invalidate();
        })
        .catch((error) => {
          if (abort.signal.aborted) return;
          // The plain colour stays; the journey carries on.
          s.failed.push(level);
          console.warn(`Orrery: ${name} is shown without its map.`, error);
        })
        .finally(() => {
          if (s.abort === abort) s.abort = s.pending = undefined;
        });
    }
    if (s.texture && uMix.value < 1) uMix.value = still ? 1 : Math.min(1, uMix.value + Math.min(delta, 0.05) * 1.6);
  });
}
type Slot = { texture?: THREE.Texture; level?: TextureSize; pending?: TextureSize; abort?: AbortController; failed: TextureSize[] };
