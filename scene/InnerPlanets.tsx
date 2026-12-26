"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { axisOnScreen, BODIES, current, moonAt, newView, place, POSITIONS, STOPS, type BodyName } from "@/lib/journey";
import type { TextureName, TextureSize } from "@/lib/textures";
import { onGlobe } from "@/lib/spots";
import { arrival, poses, touch } from "@/lib/touch";
import { aimLight, airMaterial, lightUniforms, noise, output, useMap, vertex, type AirLook } from "./shared";

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uSun, uEye, uPlain, uHaze;
  uniform float uMix, uRelief, uSoft, uGain;
  uniform vec2 uTexel;
  // Venus only: the ground under the clouds, and how far they have parted around a point.
  uniform sampler2D uGround;
  uniform float uGroundMix, uPart;
  uniform vec3 uHole;
  varying vec3 vPos;
  varying vec2 vUv;
  ${noise}

  float grey(vec2 at) { return dot(texture2D(uMap, at).rgb, vec3(0.3, 0.6, 0.1)); }

  void main() {
    vec3 up = normalize(vPos);
    vec3 view = normalize(uEye - vPos);
    vec3 east = normalize(vec3(up.z, 0.0, -up.x) + vec3(1e-5, 0.0, 0.0));
    vec3 north = cross(up, east);
    vec3 col = mix(uPlain, texture2D(uMap, vUv).rgb, uMix);

    // Bright rims and dark floors stand in for height, which gives low sun something to catch.
    vec3 n = up;
    if (uRelief > 0.0) {
      float dx = grey(vUv + vec2(uTexel.x, 0.0)) - grey(vUv - vec2(uTexel.x, 0.0));
      float dy = grey(vUv - vec2(0.0, uTexel.y)) - grey(vUv + vec2(0.0, uTexel.y));
      n = normalize(up - (east * dx + north * dy) * uRelief * uMix);
    }

    float height = dot(up, uSun);
    float sunward = max(dot(n, uSun), 0.0);
    // Bare dusty ground looks almost flat when fully lit and drops sharply to black.
    float bare = 1.7 * sunward / (sunward + max(dot(up, view), 0.0) + 0.12) * smoothstep(-0.015, 0.05, height);
    float hazy = smoothstep(-0.14, 0.95, height) * (0.7 + 0.3 * smoothstep(0.0, 0.5, dot(up, view)));
    col *= mix(bare, hazy * 1.25 + sunward * 0.25, uSoft) * uGain;
    col += uPlain * 0.0025;

    if (uPart > 0.0) {
      // Ragged at the rim, with the cloud heaped up where it has been pushed aside.
      float d = length(up - uHole) + (fbm(up * 5.0) - 0.5) * 0.55;
      float rim = uPart * 1.05;
      float open = smoothstep(rim, rim - 0.22, d) * uGroundMix;
      vec3 ground = texture2D(uGround, vUv).rgb;
      ground *= smoothstep(-0.1, 0.8, height) * (0.75 + 0.6 * sunward);
      col *= 1.0 + 0.25 * smoothstep(rim + 0.2, rim, d) * uPart;
      col = mix(col, ground, open);
    }

    float edge = pow(clamp(1.0 - dot(up, view), 0.0, 1.0), 3.0);
    col += uHaze * edge * smoothstep(-0.2, 0.5, height);
    gl_FragColor = vec4(col, 1.0);
    ${output}
  }
`;

type Look = {
  map: TextureName;
  /** Shown until the map arrives. */
  plain: string;
  relief: number;
  /** 0 is bare rock, 1 is thick cloud. */
  soft: number;
  gain: number;
  haze: string;
  axis: readonly [number, number, number];
  /** Speed of turning, in radians a second. */
  spin: number;
  air?: AirLook;
};

const LOOKS: Partial<Record<BodyName, Look>> = {
  mercury: { map: "mercury", plain: "#7d7770", relief: 3.2, soft: 0, gain: 1.25, haze: "#000000", axis: [0.05, 1, 0.3], spin: 0.01 },
  venus: {
    map: "venus-clouds", plain: "#dcc08a", relief: 0, soft: 1, gain: 0.86, haze: "#8a6a3a", axis: [-0.12, 1, 0.12], spin: -0.03,
    air: { day: "#ffd9a0", dusk: "#d07a3c", reach: 1.1, fall: 90, strength: 0.38 },
  },
  mars: {
    map: "mars", plain: "#a8653e", relief: 2.4, soft: 0.22, gain: 1.3, haze: "#6b4632", axis: [-0.226, 0.84, -0.49], spin: 0.012,
    air: { day: "#d9a184", dusk: "#6f8fb8", reach: 1.06, fall: 170, strength: 0.32 },
  },
};
const MOON: Look = { map: "moon", plain: "#8d8a85", relief: 2.6, soft: 0, gain: 1.2, haze: "#000000", axis: [0, 1, 0], spin: 0 };
const MOON_RADIUS = 0.273;

function useSurface(look: Look, body: BodyName, size: TextureSize, still: boolean) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
          ...lightUniforms(),
          uMap: { value: null },
          uMix: { value: 0 },
          uPlain: { value: new THREE.Color(look.plain) },
          uHaze: { value: new THREE.Color(look.haze) },
          uRelief: { value: look.relief },
          uSoft: { value: look.soft },
          uGain: { value: look.gain },
          uGround: { value: null },
          uGroundMix: { value: 0 },
          uPart: { value: 0 },
          uHole: { value: new THREE.Vector3(0, 0, 1) },
          uTexel: { value: new THREE.Vector2(1 / 1600, 1 / 800) },
        },
      }),
    [look],
  );
  useEffect(() => () => material.dispose(), [material]);
  useMap(material, body, look.map, size, still);
  return material;
}

type Props = { segments: number; size: TextureSize; still: boolean };

function Planet({ name, look, segments, size, still }: Props & { name: BodyName; look: Look }) {
  const { radius } = BODIES[name];
  const group = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.Mesh>(null);
  const surface = useSurface(look, name, size, still);
  const air = useMemo(() => look.air && airMaterial(look.air), [look]);
  useEffect(() => () => air?.dispose(), [air]);

  // The ground under Venus's clouds is a second map, faded in through its own pair of settings.
  const under = useMemo(() => {
    const { uGround, uGroundMix } = surface.uniforms;
    return name === "venus" ? { uniforms: { uMap: uGround, uMix: uGroundMix } } : undefined;
  }, [name, surface]);
  useMap(under, name, "venus-surface", size, still, false);

  const pose = useMemo(() => {
    const axis = axisOnScreen(STOPS.findIndex((s) => s.body === name), look.axis);
    const tilt = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
    return Object.assign(poses[name], { tilt, base: arrival(name, tilt), rate: look.spin });
  }, [name, look]);

  useFrame(({ camera }, delta) => {
    if (!group.current || !ball.current) return;
    group.current.scale.setScalar(place(name, current.time, current.aspect, group.current.position));
    group.current.quaternion.copy(pose.hold);
    ball.current.rotation.y = pose.turn;
    if (name === "venus") {
      const { uPart, uHole } = surface.uniforms;
      const { spot, open } = touch;
      const parting = open && spot?.body === "venus" ? 1 : 0;
      if (parting && spot?.at.on === "ground") uHole.value.set(...onGlobe(spot.at));
      uPart.value = still ? parting : THREE.MathUtils.damp(uPart.value, parting, 2.2, Math.min(delta, 0.05));
      if (uPart.value < 0.003) uPart.value = 0;
    }
    aimLight(ball.current, camera);
    if (shell.current) aimLight(shell.current, camera);
  });

  return (
    <group ref={group} position={POSITIONS[name]} scale={radius}>
      <mesh ref={ball} material={surface}>
        <sphereGeometry args={[1, segments, segments / 2]} />
      </mesh>
      {look.air && air && (
        <mesh ref={shell} material={air}>
          <sphereGeometry args={[look.air.reach, 96, 48]} />
        </mesh>
      )}
    </group>
  );
}

/** Slides past in the background while the journey stops at Earth. */
function Moon({ segments, size, still }: Props) {
  const ball = useRef<THREE.Mesh>(null);
  const view = useRef(newView());
  const surface = useSurface(MOON, "earth", size, still);

  useFrame(({ camera, size: screen }) => {
    if (!ball.current) return;
    ball.current.visible = moonAt(current.time, screen.width / screen.height, ball.current.position, view.current);
    if (ball.current.visible) aimLight(ball.current, camera);
  });
  return (
    <mesh ref={ball} material={surface} scale={MOON_RADIUS} rotation={[0.1, 2.4, 0]} visible={false}>
      <sphereGeometry args={[1, segments / 2, segments / 4]} />
    </mesh>
  );
}

export function InnerPlanets(props: Props) {
  return (
    <>
      {(Object.keys(LOOKS) as BodyName[]).map((name) => (
        <Planet key={name} name={name} look={LOOKS[name]!} {...props} />
      ))}
      <Moon {...props} />
    </>
  );
}
