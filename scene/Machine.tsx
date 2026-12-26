"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BODIES, current, ORRERY, ORRERY_START, place, POSITIONS, type BodyName } from "@/lib/journey";
import { output } from "./shared";

/*
 * The closing view: orbits drawn around the Sun, and the links that sit over each world.
 */

const NAMES = (Object.keys(BODIES) as BodyName[]).filter((name) => name !== "sun");

const orbitVertex = /* glsl */ `
  varying vec2 vAt;
  void main() {
    vAt = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const orbitFragment = /* glsl */ `
  uniform float uRadius, uDrawn, uLit, uWidth, uPlanet;
  varying vec2 vAt;
  void main() {
    float r = length(vAt);
    float wide = uWidth * (1.0 + uLit);
    float line = 1.0 - smoothstep(wide * 0.5 - 0.5, wide * 0.5 + 0.5, abs(r - uRadius) / fwidth(r));
    // How far behind the planet this point lies, from 0 to 1 of a turn. The line is drawn from there.
    float behind = fract((atan(vAt.y, vAt.x) - uPlanet) / 6.2831853);
    float drawn = smoothstep(uDrawn, uDrawn - 0.02, behind);
    float trail = 0.17 + 0.5 * exp(-behind * 5.0) + uLit * 0.6;
    vec3 col = mix(vec3(0.77, 0.73, 0.65), vec3(0.35, 0.53, 0.64), uLit);
    gl_FragColor = vec4(col, line * drawn * trail);
    ${output}
  }
`;

export function Machine() {
  const invalidate = useThree((s) => s.invalidate);
  const group = useRef<THREE.Group>(null);
  const markers = useRef<{ name: BodyName; element: HTMLElement }[]>([]);
  const at = useRef(new THREE.Vector3());
  const orbits = useMemo(
    () =>
      NAMES.map((name) => {
        // A band just wide enough to hold the line; the shader keeps the line itself one pixel thick.
        const { distance } = ORRERY[name];
        return {
          name,
          geometry: new THREE.RingGeometry(distance - 6, distance + 6, 180, 1),
          material: new THREE.ShaderMaterial({
            vertexShader: orbitVertex,
            fragmentShader: orbitFragment,
            uniforms: {
              uRadius: { value: distance },
              uDrawn: { value: 0 },
              uLit: { value: 0 },
              uWidth: { value: 1 },
              uPlanet: { value: 0 },
            },
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        };
      }),
    [],
  );
  useEffect(
    () => () =>
      orbits.forEach((o) => {
        o.geometry.dispose();
        o.material.dispose();
      }),
    [orbits],
  );
  useEffect(() => {
    markers.current = [...document.querySelectorAll<HTMLElement>("[data-marker]")].map((element) => ({
      element,
      name: element.dataset.marker as BodyName,
    }));
    invalidate();
  }, [invalidate]);

  useFrame(({ camera, size, viewport }) => {
    if (!group.current) return;
    const { time, aspect, lit } = current;
    const drawn = time - ORRERY_START;
    group.current.visible = drawn > 0 || current.warming;
    if (!group.current.visible) return;

    orbits.forEach(({ name, material }, i) => {
      place(name, time, aspect, at.current);
      const u = material.uniforms;
      // Laid flat, the ring's own y axis points along the scene's z axis.
      u.uPlanet.value = Math.atan2(at.current.z, at.current.x);
      u.uDrawn.value = THREE.MathUtils.smoothstep(drawn, 0.12 + i * 0.045, 0.52 + i * 0.045) * 1.03;
      u.uLit.value = lit === name ? 1 : 0;
      u.uWidth.value = Math.max(1, viewport.dpr);
    });
    for (const { name, element } of markers.current) {
      const radius = place(name, time, aspect, at.current);
      const depth = at.current.distanceTo(camera.position);
      at.current.project(camera);
      const x = ((at.current.x + 1) / 2) * size.width;
      const y = ((1 - at.current.y) / 2) * size.height;
      const across = (radius / depth) * camera.projectionMatrix.elements[5] * size.height;
      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      element.style.setProperty("--size", `${Math.max(30, across + 12).toFixed(0)}px`);
      element.classList.toggle("is-lit", lit === name);
    }
  });

  return (
    <group ref={group} position={POSITIONS.sun} rotation={[Math.PI / 2, 0, 0]} visible={false}>
      {orbits.map(({ name, geometry, material }) => (
        <mesh key={name} geometry={geometry} material={material} frustumCulled={false} />
      ))}
    </group>
  );
}
