"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { axisOnScreen, BODIES, current, place, POSITIONS, STOPS, type BodyName } from "@/lib/journey";
import { DARK_SPOT, onMap, RED_SPOT } from "@/lib/spots";
import type { TextureName, TextureSize } from "@/lib/textures";
import { arrival, poses } from "@/lib/touch";
import { aimLight, airMaterial, lightUniforms, output, useMap, vertex, type AirLook } from "./shared";

const planetFragment = /* glsl */ `
  uniform sampler2D uMap, uRing;
  uniform vec3 uSun, uEye, uPlain, uHaze;
  uniform float uMix, uRingMix, uTime, uBands, uFlow, uGain;
  uniform vec2 uSpan;
  uniform vec4 uStorm; // centre, then half its width and height, all as shares of the map
  uniform float uSwirl;
  varying vec3 vPos;
  varying vec2 vUv;

  // How the clouds move at this point, in map units per second: neighbouring bands slide
  // past each other, and the storm turns in its place.
  vec2 wind(vec2 at) {
    float narrow = 2.0 * max(sin(at.y * 3.14159), 0.05);
    vec2 q = vec2(fract(at.x - uStorm.x + 0.5) - 0.5, at.y - uStorm.y);
    vec2 e = q / uStorm.zw;
    float d = length(e);
    vec2 slide = vec2(sin(at.y * uBands) * uFlow / narrow, 0.0);
    vec2 turn = vec2(e.y * uStorm.z, -e.x * uStorm.w) * uSwirl * exp(-d * d * 1.4);
    return slide * smoothstep(0.9, 2.4, d) + turn;
  }

  void main() {
    vec3 up = normalize(vPos);
    vec3 view = normalize(uEye - vPos);
    vec3 col = uPlain;
    if (uMix > 0.0) {
      // Two copies of the map drift and take turns, so the flow never stretches it out of shape.
      vec2 flow = wind(vUv);
      const float SPAN = 24.0;
      float a = fract(uTime / SPAN), b = fract(uTime / SPAN + 0.5);
      vec3 one = texture2D(uMap, vUv - flow * (a - 0.5) * SPAN).rgb;
      vec3 two = texture2D(uMap, vUv - flow * (b - 0.5) * SPAN).rgb;
      col = mix(uPlain, mix(one, two, abs(2.0 * a - 1.0)), uMix);
    }

    float height = dot(up, uSun);
    float facing = clamp(dot(up, view), 0.0, 1.0);
    float light = smoothstep(-0.1, 0.95, height) * (0.55 + 0.45 * pow(facing, 0.5));

    // The rings stand between this point and the Sun wherever its ray crosses them.
    if (uSpan.y > 0.0 && vPos.y * uSun.y < 0.0) {
      vec3 hit = vPos - uSun * (vPos.y / uSun.y);
      float t = (length(hit.xz) - uSpan.x) / (uSpan.y - uSpan.x);
      if (t > 0.0 && t < 1.0) light *= 1.0 - 0.93 * texture2D(uRing, vec2(t, 0.5)).a * uRingMix;
    }

    col *= light * 1.5 * uGain;
    col += uPlain * 0.0025;
    col += uHaze * pow(1.0 - facing, 3.0) * smoothstep(-0.2, 0.5, height);
    gl_FragColor = vec4(col, 1.0);
    ${output}
  }
`;

// Shared by both kinds of ring: how much of the Sun the planet hides from this point.
const ringShadow = /* glsl */ `
  uniform vec3 uSun, uEye;
  uniform vec2 uSpan;
  uniform float uSquash;
  varying vec3 vPos;
  float sunlight(vec3 p) {
    // Stretched so that the flattened planet becomes a plain sphere of radius 1.
    vec3 s = normalize(vec3(uSun.xy, uSun.z / uSquash));
    float along = dot(p, s);
    float miss = length(p - s * along);
    return along > 0.0 ? 1.0 : smoothstep(0.985, 1.02, miss);
  }
`;
const saturnRingFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uMix;
  ${ringShadow}
  void main() {
    float t = (length(vPos.xy) - uSpan.x) / (uSpan.y - uSpan.x);
    vec4 ice = mix(vec4(0.62, 0.55, 0.44, 0.45 * smoothstep(0.0, 0.3, t)), texture2D(uMap, vec2(clamp(t, 0.002, 0.998), 0.5)), uMix);
    // Seen from the side the Sun doesn't reach, only light that leaks through the thin parts shows.
    float lit = uSun.z * uEye.z > 0.0 ? 1.0 : 0.12 + 0.35 * (1.0 - ice.a);
    vec3 col = ice.rgb * lit * (0.02 + 0.98 * sunlight(vPos)) * 1.35;
    gl_FragColor = vec4(col, ice.a);
    ${output}
  }
`;
const uranusRingFragment = /* glsl */ `
  ${ringShadow}
  // A narrow ring at r, never thinner than a pixel; it fades instead.
  float ring(float d, float r, float width, float px) {
    float w = max(width, px * 0.9);
    return width / w * (1.0 - smoothstep(w * 0.4, w * 0.4 + px, abs(d - r)));
  }
  void main() {
    float d = length(vPos.xy), px = fwidth(d);
    float a = ring(d, 1.637, 0.004, px) * 0.35 + ring(d, 1.652, 0.004, px) * 0.35 + ring(d, 1.666, 0.004, px) * 0.35
      + ring(d, 1.75, 0.006, px) * 0.5 + ring(d, 1.786, 0.006, px) * 0.5 + ring(d, 1.862, 0.004, px) * 0.4
      + ring(d, 1.9, 0.006, px) * 0.45 + ring(d, 2.006, 0.013, px) * 0.95;
    gl_FragColor = vec4(vec3(0.6, 0.64, 0.66) * (0.03 + 0.97 * sunlight(vPos)), a * 0.75);
    ${output}
  }
`;

type Vec3 = readonly [number, number, number];
type Look = {
  map: TextureName;
  /** Shown until the map arrives. */
  plain: string;
  gain: number;
  haze: string;
  /** How much narrower it is from pole to pole. */
  squash: number;
  /** The direction of the north pole as it appears on screen, and at which moment of the stop. */
  axis: Vec3;
  axisAt: number;
  /** Number of alternating winds from pole to pole, and their speed. */
  bands: number;
  flow: number;
  storm: { at: readonly [number, number]; size: readonly [number, number]; swirl: number };
  spin: number;
  air: AirLook;
  ring?: { from: number; to: number; map?: TextureName };
};

const LOOKS = {
  jupiter: {
    map: "jupiter", plain: "#b8977a", gain: 0.92, haze: "#4a3a2c", squash: 0.935, axis: [0.06, 1, 0.02], axisAt: 0.5, bands: 46, flow: 0.0011,
    storm: { at: onMap(RED_SPOT), size: [0.036, 0.037], swirl: 0.16 }, spin: 0.004,
    air: { day: "#e0b98c", dusk: "#7a4a30", reach: 1.03, fall: 220, strength: 0.28 },
  },
  saturn: {
    // Seen exactly edge-on early in the stop; then the camera climbs and the rings open.
    map: "saturn", plain: "#c9b07c", gain: 1.1, haze: "#4d4026", squash: 0.902, axis: [-0.2, 0.98, 0], axisAt: 0.14, bands: 30, flow: 0.0008,
    storm: { at: [0.5, 0.3], size: [0.01, 0.01], swirl: 0 }, spin: 0.006,
    air: { day: "#e2c894", dusk: "#8a6a40", reach: 1.03, fall: 220, strength: 0.22 },
    ring: { from: 1.24, to: 2.27, map: "saturn-ring" },
  },
  uranus: {
    map: "uranus", plain: "#a5d3d9", gain: 0.92, haze: "#2f5f68", squash: 0.977, axis: [0.95, 0.08, 0.32], axisAt: 0.9, bands: 12, flow: 0.0004,
    storm: { at: [0.5, 0.5], size: [0.01, 0.01], swirl: 0 }, spin: -0.006,
    air: { day: "#9fe0ea", dusk: "#4f8fa8", reach: 1.05, fall: 130, strength: 0.4 },
    ring: { from: 1.6, to: 2.03 },
  },
  neptune: {
    map: "neptune", plain: "#4066b8", gain: 1.2, haze: "#1d3f8a", squash: 0.983, axis: [0.42, 0.9, 0.1], axisAt: 0.6, bands: 18, flow: 0.0013,
    storm: { at: onMap(DARK_SPOT), size: [0.036, 0.03], swirl: 0.05 }, spin: 0.005,
    air: { day: "#5c96ff", dusk: "#3458b0", reach: 1.06, fall: 110, strength: 0.6 },
  },
} satisfies Partial<Record<BodyName, Look>>;

type Props = { segments: number; size: TextureSize; still: boolean };

function Planet({ name, look, segments, size, still }: Props & { name: BodyName; look: Look }) {
  const group = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.Mesh>(null);
  const disc = useRef<THREE.Mesh>(null);
  const { radius } = BODIES[name];

  const pose = useMemo(() => {
    const stop = STOPS.findIndex((s) => s.body === name);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axisOnScreen(stop, look.axis, look.axisAt));
    return Object.assign(poses[name], { tilt: q, base: arrival(name, q, 0.6), rate: look.spin, squash: look.squash });
  }, [name, look]);

  const materials = useMemo(() => {
    const span = new THREE.Vector2(look.ring?.from ?? 0, look.ring?.map ? look.ring.to : 0);
    const { at, size: extent, swirl } = look.storm;
    const surface = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: planetFragment,
      uniforms: {
        ...lightUniforms(),
        uMap: { value: null },
        uMix: { value: 0 },
        uRing: { value: null },
        uRingMix: { value: 0 },
        uSpan: { value: span },
        uPlain: { value: new THREE.Color(look.plain) },
        uHaze: { value: new THREE.Color(look.haze) },
        uGain: { value: look.gain },
        uTime: { value: 0 },
        uBands: { value: look.bands },
        uFlow: { value: look.flow },
        uStorm: { value: new THREE.Vector4(...at, ...extent) },
        uSwirl: { value: swirl },
      },
    });
    const ring =
      look.ring &&
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: look.ring.map ? saturnRingFragment : uranusRingFragment,
        uniforms: {
          ...lightUniforms(),
          uMap: { value: null },
          uMix: { value: 0 },
          uSpan: { value: new THREE.Vector2(look.ring.from, look.ring.to) },
          uSquash: { value: look.squash },
        },
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
    return { surface, ring, air: airMaterial(look.air) };
  }, [look]);
  useEffect(() => () => Object.values(materials).forEach((m) => m?.dispose()), [materials]);

  useMap(materials.surface, name, look.map, size, still);
  useMap(look.ring?.map ? materials.ring : undefined, name, look.ring?.map ?? look.map, size, still);

  useFrame(({ camera }, delta) => {
    if (!group.current || !ball.current || !shell.current) return;
    group.current.scale.setScalar(place(name, current.time, current.aspect, group.current.position));
    group.current.quaternion.copy(pose.hold);
    ball.current.rotation.y = pose.turn;
    const { surface, ring } = materials;
    if (!still) surface.uniforms.uTime.value += Math.min(delta, 0.05);
    if (ring) {
      surface.uniforms.uRing.value = ring.uniforms.uMap.value;
      surface.uniforms.uRingMix.value = ring.uniforms.uMix.value;
    }
    aimLight(ball.current, camera);
    aimLight(shell.current, camera);
    if (disc.current) aimLight(disc.current, camera);
  });

  return (
    <group ref={group} position={POSITIONS[name]} scale={radius}>
      <mesh ref={ball} material={materials.surface} scale={[1, look.squash, 1]}>
        <sphereGeometry args={[1, segments, segments / 2]} />
      </mesh>
      <mesh ref={shell} material={materials.air} scale={[1, look.squash, 1]}>
        <sphereGeometry args={[look.air.reach, 96, 48]} />
      </mesh>
      {look.ring && materials.ring && (
        <mesh ref={disc} material={materials.ring} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[look.ring.from, look.ring.to, 192, 1]} />
        </mesh>
      )}
    </group>
  );
}

export function OuterPlanets(props: Props) {
  return (
    <>
      {(Object.keys(LOOKS) as (keyof typeof LOOKS)[]).map((name) => (
        <Planet key={name} name={name} look={LOOKS[name]} {...props} />
      ))}
    </>
  );
}
