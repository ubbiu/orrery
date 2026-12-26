"use client";
import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useStore, useThree } from "@react-three/fiber";
import { lazy, Suspense, useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { Quality } from "@/lib/device";
import { current, FOV, newView, ORRERY_START, viewAt } from "@/lib/journey";
import type { TextureSet } from "@/lib/textures";
import { lookCloser, stepTurns } from "@/lib/touch";
import { Earth } from "./Earth";
import { InnerPlanets } from "./InnerPlanets";
import { Machine } from "./Machine";
import { OuterPlanets } from "./OuterPlanets";
import { Stars } from "./Stars";
import { Sun } from "./Sun";
import { Touch } from "./Touch";

const Effects = lazy(() => import("./Effects"));

/** Follows the route in lib/journey.ts. */
function CameraRig({ progress, reduced }: { progress: RefObject<number>; reduced: boolean }) {
  const eased = useRef(progress.current);
  const view = useRef(newView());
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => invalidate(), [invalidate, reduced]);

  useFrame(({ camera, size }, delta) => {
    const target = progress.current;
    const cut = reduced || current.jump > 0;
    if (current.jump > 0) current.jump--;
    eased.current = cut ? target : THREE.MathUtils.damp(eased.current, target, 6, Math.min(delta, 0.05));
    current.time = eased.current;
    current.aspect = size.width / size.height;
    viewAt(eased.current, current.aspect, view.current);
    stepTurns(Math.min(delta, 0.05), view.current, reduced);
    const zoom = lookCloser(view.current);
    const { position, quaternion, x, y } = view.current;
    // Seen from far above, depth needs its precision further away.
    (camera as THREE.PerspectiveCamera).near = eased.current > ORRERY_START ? 2 : 0.1;
    camera.position.copy(position);
    camera.quaternion.copy(quaternion);
    (camera as THREE.PerspectiveCamera).zoom = zoom;
    // Shifting the picture, not the camera, keeps the globes perfectly round off-centre.
    (camera as THREE.PerspectiveCamera).setViewOffset(
      size.width, size.height, (-x * size.width) / 2, (y * size.height) / 2, size.width, size.height,
    );
    camera.updateMatrixWorld();
  });
  return null;
}
/**
 * Prepares every world's material early, which would otherwise make the flight stutter as each planet appears.
 * The opening view is shown first; the rest is compiled in the background, then drawn out of sight for a moment.
 */
function WarmUp() {
  const frames = useRef(-1);
  const compiled = useRef(false);
  const culled = useRef<THREE.Object3D[]>([]);
  useFrame(({ gl, scene, camera, invalidate }) => {
    const FRAMES = 60;
    if (frames.current > FRAMES) return;
    current.warming = true;
    if (frames.current === -1) {
      frames.current = 0;
      const go = () => {
        compiled.current = true;
        invalidate();
      };
      // After this frame is on screen. If compiling ahead fails, the drawing below still does it.
      setTimeout(() => gl.compileAsync(scene, camera).then(go, go), 50);
    }
    if (!compiled.current) return;
    if (frames.current === 0) {
      scene.traverse((o) => {
        if (o.frustumCulled) culled.current.push(o);
      });
      culled.current.forEach((o) => (o.frustumCulled = false));
    }
    if (frames.current++ === FRAMES) culled.current.forEach((o) => (o.frustumCulled = true));
    current.warming = frames.current <= FRAMES;
    invalidate();
  });
  return null;
}
/**
 * Resizing a canvas wipes it, and the browser may show it empty before the next frame: a blink.
 * This draws again in the same instant, whether the window, the scrollbar or the quality changed.
 */
function RedrawOnResize() {
  const store = useStore();
  useEffect(() => {
    const { gl } = store.getState();
    let [width, height] = [gl.domElement.width, gl.domElement.height];
    let waiting = false;
    return store.subscribe(() => {
      const canvas = gl.domElement;
      if (waiting || (canvas.width === width && canvas.height === height)) return;
      waiting = true;
      // Once everything about the new size is known, but still before the screen is updated.
      queueMicrotask(() => {
        waiting = false;
        [width, height] = [canvas.width, canvas.height];
        if (store.getState().internal.active) store.getState().advance(performance.now());
      });
    });
  }, [store]);
  return null;
}
/** With reduced motion nothing animates, so frames are only drawn when something changes. */
function DrawOnRequest({ request }: { request: RefObject<() => void> }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    request.current = () => invalidate();
    return () => {
      request.current = () => {};
    };
  }, [invalidate, request]);
  return null;
}

type Props = {
  textures: TextureSet;
  quality: Quality;
  progress: RefObject<number>;
  request: RefObject<() => void>;
  reduced: boolean;
  still: boolean;
  onReady: () => void;
  onFail: () => void;
};

const pixelRatio = (q: Quality) =>
  Math.min(window.devicePixelRatio, q.maxDpr, Math.sqrt(q.maxPixels / (window.innerWidth * window.innerHeight)));

export default function Scene({ textures, quality, progress, request, reduced, still, onReady, onFail }: Props) {
  const [base, setBase] = useState(() => pixelRatio(quality));
  const [scale, setScale] = useState(1);
  // Quality may climb back after a slow moment, but once that proves too much it stays where it works.
  const climbed = useRef(false);
  const settled = useRef(false);

  useEffect(() => {
    const update = () => setBase(pixelRatio(quality));
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [quality]);

  return (
    <Canvas
      dpr={base * scale}
      frameloop={reduced ? "demand" : "always"}
      camera={{ fov: FOV, near: 0.1, far: 9000, position: [0, 0, 4] }}
      gl={{ antialias: !quality.effects, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor("#050608");
        // Waiting for each shader's error report slows the first frame, and only helps while developing.
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
        gl.domElement.addEventListener("webglcontextlost", onFail, { once: true });
        // Two frames: one to upload the textures, one to be sure it is on screen.
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
    >
      <PerformanceMonitor
        bounds={() => [28, 50]}
        onIncline={() => {
          if (settled.current || scale === 1) return;
          climbed.current = true;
          setScale(Math.min(1, scale + 0.12));
        }}
        onDecline={() => {
          // Slow while the other worlds are being prepared says nothing about the journey.
          if (current.warming) return;
          settled.current ||= climbed.current;
          // Only the resolution falls. Taking the effects away would flash and change the whole picture.
          if (scale > 0.5) setScale(scale - 0.12);
        }}
      >
        <CameraRig progress={progress} reduced={reduced} />
        <WarmUp />
        <RedrawOnResize />
        <DrawOnRequest request={request} />
        <Stars count={quality.stars} milkyWay={textures["milky-way"]} />
        <Earth textures={textures} segments={quality.segments} still={reduced || still} />
        <Sun segments={quality.segments} size={quality.textures} still={reduced || still} />
        <InnerPlanets segments={quality.segments} size={quality.textures} still={reduced || still} />
        <OuterPlanets segments={quality.segments} size={quality.textures} still={reduced || still} />
        <Machine />
        <Touch />
        {quality.effects && (
          <Suspense fallback={null}>
            <Effects multisampling={quality.multisampling} />
          </Suspense>
        )}
      </PerformanceMonitor>
    </Canvas>
  );
}
