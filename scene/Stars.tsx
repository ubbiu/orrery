"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { current, ORRERY_START } from "@/lib/journey";

const pointVertex = /* glsl */ `
  attribute float size;
  attribute vec3 tint;
  uniform float uDpr;
  varying vec3 vTint;
  void main() {
    vTint = tint;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * uDpr;
  }
`;
const pointFragment = /* glsl */ `
  uniform float uGlow;
  varying vec3 vTint;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    gl_FragColor = vec4(uGlow * vTint * exp(-d * d * 4.5) * smoothstep(1.0, 0.8, d), 1.0);
    gl_FragColor = clamp(gl_FragColor, 0.0, 100.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
const skyVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = vec2(uv.x, 1.0 - uv.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    // Behind everything, so it can be drawn after the planets and skip what they cover.
    gl_Position.z = gl_Position.w * 0.999999;
  }
`;
const skyFragment = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;
  void main() {
    gl_FragColor = vec4(texture2D(uMap, vUv).rgb * 0.36, 1.0);
    gl_FragColor = clamp(gl_FragColor, 0.0, 100.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// A fixed random sequence keeps the sky the same on every visit.
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function starGeometry(count: number) {
  const rnd = random(1704);
  const position = new Float32Array(count * 3);
  const tint = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const v = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    // Three depths, so near stars drift more than far ones as the camera moves.
    const radius = [70, 150, 280][i % 3] * (0.85 + rnd() * 0.3);
    v.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1);
    if (v.lengthSq() > 1 || v.lengthSq() < 0.01) {
      i--;
      continue;
    }
    v.normalize().multiplyScalar(radius).toArray(position, i * 3);
    const bright = 0.32 + Math.pow(rnd(), 6) * 2.4;
    const heat = rnd();
    const [r, g, b] = heat < 0.2 ? [1, 0.78, 0.6] : heat < 0.75 ? [1, 0.97, 0.93] : [0.74, 0.85, 1];
    tint.set([r * bright, g * bright, b * bright], i * 3);
    size[i] = 2 + Math.min(bright, 1.6) * 1.7;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("tint", new THREE.BufferAttribute(tint, 3));
  geometry.setAttribute("size", new THREE.BufferAttribute(size, 1));
  return geometry;
}

export function Stars({ count, milkyWay }: { count: number; milkyWay: THREE.Texture }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const geometry = useMemo(() => starGeometry(count), [count]);
  const points = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: pointVertex,
        fragmentShader: pointFragment,
        uniforms: { uDpr: { value: 1 }, uGlow: { value: 1 } },
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );
  const sky = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
        uniforms: { uMap: { value: milkyWay } },
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [milkyWay],
  );
  useEffect(() => {
    points.uniforms.uDpr.value = dpr;
  }, [points, dpr]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => points.dispose(), [points]);
  useEffect(() => () => sky.dispose(), [sky]);

  const far = useRef<THREE.Mesh>(null);
  const near = useRef<THREE.Points>(null);
  useFrame(({ camera }) => {
    // Fainter behind the closing view, so the planets aren't lost among them.
    points.uniforms.uGlow.value = 1 - 0.62 * THREE.MathUtils.smoothstep(current.time, ORRERY_START, ORRERY_START + 0.75);
    far.current?.position.copy(camera.position);
    near.current?.position.copy(camera.position).multiplyScalar(0.96);
  });

  return (
    <>
      <mesh ref={far} material={sky} rotation={[0.5, 1.2, 0.35]} renderOrder={1}>
        <sphereGeometry args={[400, 48, 24]} />
      </mesh>
      <points ref={near} geometry={geometry} material={points} frustumCulled={false} renderOrder={-1} />
    </>
  );
}
