"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BODIES, current, ORRERY_START, place } from "@/lib/journey";
import type { TextureSize } from "@/lib/textures";
import { onGlobe, SPOTS } from "@/lib/spots";
import { arrival, poses } from "@/lib/touch";
import { noise, output, useMap, vertex } from "./shared";

const TILT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0, -0.1));
Object.assign(poses.sun, { tilt: TILT, base: arrival("sun", TILT), rate: 0.004 });
const marked = SPOTS.find((s) => s.id === "sunspots")!.at;
const GROUP = new THREE.Vector3(...(marked.on === "ground" ? onGlobe(marked) : ([0, 0, 1] as const)));

const surfaceFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uEye, uGroup;
  uniform float uTime, uMix, uStar;
  varying vec3 vPos;
  varying vec2 vUv;
  ${noise}
  // A dark heart in a paler, ragged fringe.
  float sunspot(vec3 n, vec3 at, float size) {
    float d = length(n - at) / size;
    if (d > 2.0) return 1.0;
    d *= 0.8 + 0.4 * value(n * 90.0);
    return 1.0 - 0.42 * smoothstep(1.05, 0.85, d) - 0.5 * smoothstep(0.52, 0.4, d);
  }
  void main() {
    vec3 n = normalize(vPos);
    float t = uTime;
    // The map drifts and folds slowly, with finer cells boiling on top.
    vec2 churn = vec2(value(n * 11.0 + vec3(0.0, t * 0.16, 0.0)), value(n * 11.0 + vec3(9.0, 0.0, -t * 0.16))) - 0.5;
    float map = mix(0.5, texture2D(uMap, vUv + churn * 0.007).r, uMix);
    float cells = value(n * 64.0 + vec3(churn * 3.0, t * 0.22)) - 0.5;
    float facing = max(dot(n, normalize(uEye - vPos)), 0.0);

    // The edge is cooler and darker: there we see only the upper layers.
    float heat = map * 0.92 + cells * 0.13 + (pow(facing, 0.6) - 0.78) * 0.62;
    heat *= sunspot(n, uGroup, 0.06) * sunspot(n, normalize(uGroup + vec3(0.09, -0.03, 0.09)), 0.034) * sunspot(n, normalize(uGroup + vec3(0.03, 0.06, 0.08)), 0.016);
    vec3 col = mix(vec3(0.1, 0.012, 0.002), vec3(0.95, 0.2, 0.025), smoothstep(-0.05, 0.42, heat));
    col = mix(col, vec3(1.55, 0.72, 0.2), smoothstep(0.34, 0.8, heat));
    col += vec3(1.2, 0.8, 0.4) * smoothstep(0.76, 1.1, heat);
    gl_FragColor = vec4(mix(col, vec3(3.0, 2.7, 2.3), uStar), 1.0);
    ${output}
  }
`;

const coronaVertex = /* glsl */ `
  uniform float uSize;
  varying vec2 vAt;
  void main() {
    vAt = position.xy * 2.0;
    vec4 centre = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    centre.xy += position.xy * 2.0 * uSize;
    gl_Position = projectionMatrix * centre;
  }
`;
const coronaFragment = /* glsl */ `
  uniform float uCore, uTime, uStar;
  varying vec2 vAt;
  ${noise}
  void main() {
    float d = length(vAt);
    if (d > 1.0) discard;
    float away = max(d - uCore, 0.0) / uCore;
    vec3 dir = vec3(vAt / max(d, 1e-4), 0.0);
    // Long streamers, uneven around the disc, then short flames hugging the edge.
    float streams = value(dir * 3.2 + vec3(0.0, 0.0, uTime * 0.03)) * 0.65 + value(dir * 11.0 + vec3(4.0, 0.0, uTime * 0.05)) * 0.35;
    float fade = smoothstep(1.0, 0.35, d);
    float glow = exp(-away * mix(7.5, 3.0, streams)) * 0.42 + exp(-away * 1.5) * 0.05;
    // The flames die out close to the edge, so most of the screen can skip them.
    float flames = away > 0.3 ? 0.0 : exp(-away * 60.0 / (0.25 + 1.6 * pow(value(dir * 26.0 + vec3(0.0, away * 9.0, uTime * 0.12)), 3.0)));
    vec3 col = vec3(1.0, 0.5, 0.2) * glow * fade + vec3(1.3, 0.3, 0.07) * flames * 0.8;
    // From the outer planets it is only a dazzling star.
    col = mix(col, vec3(1.0, 0.86, 0.7) * (exp(-away * 1.1) * 0.9 + exp(-away * 0.35) * 0.08) * fade, uStar);
    gl_FragColor = vec4(col, 1.0);
    ${output}
  }
`;

const UP = new THREE.Vector3(0, 1, 0);
const turned = new THREE.Quaternion();

export function Sun({ segments, size, still }: { segments: number; size: TextureSize; still: boolean }) {
  const { radius } = BODIES.sun;
  const ball = useRef<THREE.Mesh>(null);
  const surface = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: surfaceFragment,
        uniforms: { uMap: { value: null }, uMix: { value: 0 }, uGroup: { value: GROUP }, uEye: { value: new THREE.Vector3() }, uTime: { value: 0 }, uStar: { value: 0 } },
      }),
    [],
  );
  const corona = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: coronaVertex,
        fragmentShader: coronaFragment,
        uniforms: { uSize: { value: 1 }, uCore: { value: 0.2 }, uTime: { value: 0 }, uStar: { value: 0 } },
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => () => surface.dispose(), [surface]);
  useEffect(() => () => corona.dispose(), [corona]);
  useMap(surface, "sun", "sun", size, still);

  useFrame(({ camera }, delta) => {
    if (!still) surface.uniforms.uTime.value += Math.min(delta, 0.05);
    corona.uniforms.uTime.value = surface.uniforms.uTime.value;
    const { smoothstep } = THREE.MathUtils;
    const star = smoothstep(camera.position.length(), 150, 380) * (1 - smoothstep(current.time, ORRERY_START, ORRERY_START + 0.5));
    surface.uniforms.uStar.value = corona.uniforms.uStar.value = star;
    const size = (ball.current ? place("sun", current.time, current.aspect, ball.current.position) : radius) * (1 - star * 0.68);
    if (ball.current) {
      ball.current.scale.setScalar(size);
      ball.current.quaternion.copy(poses.sun.hold).multiply(turned.setFromAxisAngle(UP, poses.sun.turn));
      ball.current.updateWorldMatrix(true, false);
      ball.current.worldToLocal(surface.uniforms.uEye.value.copy(camera.position));
    }
    // Far away the Sun shrinks, but its glare keeps it the brightest thing in the sky.
    const reach = Math.max(size * 3.4, camera.position.length() * 0.055);
    corona.uniforms.uSize.value = reach;
    corona.uniforms.uCore.value = size / reach;
  });

  return (
    <>
      <mesh ref={ball} material={surface} scale={radius}>
        <sphereGeometry args={[1, segments, segments / 2]} />
      </mesh>
      <mesh material={corona} frustumCulled={false}>
        <planeGeometry />
      </mesh>
    </>
  );
}
