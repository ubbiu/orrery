"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { current, newView, POSITIONS, place, viewAt } from "@/lib/journey";
import type { TextureSet } from "@/lib/textures";
import { arrival, poses } from "@/lib/touch";
import { aimLight, airMaterial, lightUniforms, vertex, type AirLook } from "./shared";

const TILT = THREE.MathUtils.degToRad(23.4);
const CLOUD_HEIGHT = 1.006;
const AIR: AirLook = { day: "#3880ff", dusk: "#e65c29", reach: 1.16, fall: 62, strength: 1.15 };

const surfaceFragment = /* glsl */ `
  uniform sampler2D uDay, uNight, uClouds, uNormal, uOcean;
  uniform vec3 uSun, uEye;
  uniform float uCloudShift;
  varying vec3 vPos;
  varying vec2 vUv;

  void main() {
    vec3 up = normalize(vPos);
    vec3 view = normalize(uEye - vPos);
    vec3 east = normalize(vec3(up.z, 0.0, -up.x) + vec3(1e-5, 0.0, 0.0));
    vec3 north = cross(up, east);
    vec3 relief = texture2D(uNormal, vUv).xyz * 2.0 - 1.0;
    vec3 n = normalize(up * relief.z + (east * relief.x + north * relief.y) * 0.9);

    float height = dot(up, uSun);
    float daylight = smoothstep(-0.1, 0.22, height);
    float light = max(dot(n, uSun), 0.0) * smoothstep(-0.06, 0.12, height);

    // Clouds throw soft shadows away from the sun.
    vec2 toSun = vec2(dot(uSun, east), -dot(uSun, north)) * vec2(0.5, 1.0) * 0.0035;
    float shade = texture2D(uClouds, vUv + toSun + vec2(uCloudShift, 0.0)).r;

    vec3 warm = mix(vec3(1.0, 0.46, 0.2), vec3(1.0, 0.97, 0.92), smoothstep(0.0, 0.38, height));
    vec3 day = texture2D(uDay, vUv).rgb;
    vec3 col = day * warm * light * 2.5 * (1.0 - shade * 0.55);

    float sea = texture2D(uOcean, vUv).r;
    vec3 halfway = normalize(uSun + view);
    float glint = pow(max(dot(up, halfway), 0.0), 90.0) * 0.9 + pow(max(dot(up, halfway), 0.0), 14.0) * 0.1;
    col += warm * glint * sea * daylight * (1.0 - shade);

    float cities = texture2D(uNight, vUv).r;
    col += vec3(1.0, 0.62, 0.3) * cities * cities * 2.2 * (1.0 - daylight) * (1.0 - shade * 0.8);

    // Air seen at a shallow angle turns the lit edge blue, and orange where day ends.
    float edge = pow(clamp(1.0 - dot(up, view), 0.0, 1.0), 3.2);
    vec3 air = mix(vec3(0.6, 0.26, 0.13), vec3(0.24, 0.52, 1.0), smoothstep(-0.05, 0.3, height));
    col += air * edge * smoothstep(-0.18, 0.4, height) * 1.1;
    col += day * 0.006;

    gl_FragColor = vec4(col, 1.0);
    gl_FragColor = clamp(gl_FragColor, 0.0, 100.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const cloudFragment = /* glsl */ `
  uniform sampler2D uClouds;
  uniform vec3 uSun, uEye;
  varying vec3 vPos;
  varying vec2 vUv;

  void main() {
    vec3 up = normalize(vPos);
    float height = dot(up, uSun);
    float cover = texture2D(uClouds, vUv).r;
    float light = smoothstep(-0.08, 0.7, height);
    vec3 warm = mix(vec3(1.0, 0.42, 0.2), vec3(1.0, 0.985, 0.96), smoothstep(-0.02, 0.32, height));
    float edge = clamp(1.0 - dot(up, normalize(uEye - vPos)), 0.0, 1.0);
    vec3 col = warm * light * mix(0.62, 1.05, cover) + vec3(0.004, 0.006, 0.01);
    gl_FragColor = vec4(col, cover * 0.94 * (1.0 - pow(edge, 5.0)));
    gl_FragColor = clamp(gl_FragColor, 0.0, 100.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Tilted as it should look in the opening view.
const ORIENTATION = viewAt(0, 1.6, newView()).quaternion.multiply(
  new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0, -TILT)),
);

/** The turn seen in the opening view, and the one that puts Japan's lights on the night side later. */
const OPENING_TURN = 4.35;
const RETURN_TURN = arrival("earth", ORIENTATION);
Object.assign(poses.earth, { tilt: ORIENTATION, base: OPENING_TURN, rate: 0.014 });

type Props = { textures: TextureSet; segments: number; still: boolean };

export function Earth({ textures, segments, still }: Props) {
  const planet = useRef<THREE.Mesh>(null);
  const clouds = useRef<THREE.Mesh>(null);
  const air = useRef<THREE.Mesh>(null);
  const drift = useRef(0);

  const materials = useMemo(() => {
    return {
      surface: new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: surfaceFragment,
        uniforms: {
          ...lightUniforms(),
          uDay: { value: textures["earth-day"] },
          uNight: { value: textures["earth-night"] },
          uClouds: { value: textures["earth-clouds"] },
          uNormal: { value: textures["earth-normal"] },
          uOcean: { value: textures["earth-ocean"] },
          uCloudShift: { value: 0 },
        },
      }),
      clouds: new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: cloudFragment,
        uniforms: { ...lightUniforms(), uClouds: { value: textures["earth-clouds"] } },
        transparent: true,
        depthWrite: false,
      }),
      air: airMaterial(AIR),
    };
  }, [textures]);

  useEffect(() => () => Object.values(materials).forEach((m) => m.dispose()), [materials]);

  useFrame(({ camera }, delta) => {
    if (!planet.current || !clouds.current || !air.current) return;
    const group = planet.current.parent;
    group?.scale.setScalar(place("earth", current.time, current.aspect, group.position));
    group?.quaternion.copy(poses.earth.hold);
    // The clouds drift a little faster than the ground.
    if (!still) drift.current += Math.min(delta, 0.05) * 0.004;
    poses.earth.base = current.time < 4 ? OPENING_TURN : RETURN_TURN;
    planet.current.rotation.y = poses.earth.turn;
    clouds.current.rotation.y = poses.earth.turn + drift.current;
    materials.surface.uniforms.uCloudShift.value =
      (planet.current.rotation.y - clouds.current.rotation.y) / (Math.PI * 2);
    for (const mesh of [planet.current, clouds.current, air.current]) aimLight(mesh, camera);
  });

  return (
    <group position={POSITIONS.earth} quaternion={ORIENTATION}>
      <mesh ref={planet} material={materials.surface}>
        <sphereGeometry args={[1, segments, segments / 2]} />
      </mesh>
      <mesh ref={clouds} material={materials.clouds} scale={CLOUD_HEIGHT}>
        <sphereGeometry args={[1, segments, segments / 2]} />
      </mesh>
      <mesh ref={air} material={materials.air}>
        <sphereGeometry args={[AIR.reach, 64, 32]} />
      </mesh>
    </group>
  );
}
