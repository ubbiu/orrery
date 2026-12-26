"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { current, FOV, newView, place, STOPS } from "@/lib/journey";
import { SPOTS, type Spot } from "@/lib/spots";
import { flat, locate, poses, touch } from "@/lib/touch";

/*
 * Keeps the page's own controls over the 3D view: a round handle on the planet to drag,
 * and a button over each hotspot. They are ordinary HTML, so keyboards and screen readers can use them.
 */

const HALF = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
/** Rings can be grabbed too. */
const REACH: Partial<Record<string, number>> = { saturn: 1.7, uranus: 1.6 };

export function Touch() {
  const invalidate = useThree((s) => s.invalidate);
  const handles = useRef<(HTMLElement | null)[]>([]);
  const spots = useRef<{ spot: Spot; element: HTMLElement; stop: number }[]>([]);
  const view = useRef(newView());
  const at = useRef(new THREE.Vector3());

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("[data-stop]")];
    handles.current = sections.map((s) => s.querySelector<HTMLElement>("[data-turn]"));
    spots.current = [...document.querySelectorAll<HTMLElement>("[data-spot]")].map((element) => ({
      element,
      spot: SPOTS.find((s) => s.id === element.dataset.spot)!,
      stop: sections.findIndex((s) => s.contains(element)),
    }));
    invalidate();
  }, [invalidate]);

  useFrame(({ camera, size }) => {
    const { body, closing } = STOPS[touch.stop];
    if (closing) return;
    const v = view.current;
    v.position.copy(camera.position);
    v.quaternion.copy(camera.quaternion);
    const { zoom, view: shift } = camera as THREE.PerspectiveCamera;
    const [sx, sy] = [(-2 * (shift?.offsetX ?? 0)) / size.width, (2 * (shift?.offsetY ?? 0)) / size.height];
    const onScreen = (p: THREE.Vector3) => {
      const [x, y, depth] = flat(p, v);
      return [((x * zoom + sx + 1) / 2) * size.width, ((1 - y * zoom - sy) / 2) * size.height, depth];
    };

    const radius = place(body, current.time, current.aspect, at.current);
    const [x, y, depth] = onScreen(at.current);
    const px = ((Math.tan(Math.asin(Math.min(0.99, radius / depth))) / HALF) * zoom * size.height) / 2;
    touch.px = THREE.MathUtils.clamp(px, 70, 460);
    const handle = handles.current[touch.stop];
    if (handle) {
      handle.style.setProperty("--x", `${x.toFixed(0)}px`);
      handle.style.setProperty("--y", `${y.toFixed(0)}px`);
      handle.style.setProperty("--r", `${Math.max(44, px * (REACH[body] ?? 1.03)).toFixed(0)}px`);
      // Read out only while it is in use, not as the planet turns by itself.
      if (document.activeElement === handle) {
        const [round, tipped] = [poses[body].spin, poses[body].lean].map((a) => Math.round(THREE.MathUtils.radToDeg(a) / 5) * 5);
        const now = String(((round % 360) + 360) % 360);
        const text = `${now}° round${tipped ? `, tipped ${tipped}°` : ""}`;
        if (handle.getAttribute("aria-valuetext") !== text) {
          handle.setAttribute("aria-valuenow", now);
          handle.setAttribute("aria-valuetext", text);
        }
      }
    }

    const placed: [number, number][] = [];
    for (const { spot, element, stop } of spots.current) {
      if (stop !== touch.stop) continue;
      const seen = locate(spot, v, at.current);
      let [left, top] = onScreen(at.current);
      if (seen) {
        // A place can lie under the buttons at the top or past an edge. Its ring then
        // waits at the nearest spot a finger can reach, clear of the others.
        const { clamp, lerp } = THREE.MathUtils;
        const y = clamp(top, size.height < 480 ? 74 : 82, size.height - 76);
        let x = clamp(left, 28, size.width - 28);
        for (const [px, py] of placed) if (Math.abs(px - x) < 50 && Math.abs(py - y) < 50) x = px < size.width / 2 ? px + 50 : px - 50;
        placed.push([x, y]);
        left = lerp(x, left, touch.weight);
        top = lerp(y, top, touch.weight);
      }
      element.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
      element.classList.toggle("is-away", !seen);
      element.classList.toggle("is-right", left > size.width * 0.8);
    }
  });
  return null;
}
