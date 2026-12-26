"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { hasWebGL, isStill, pickQuality, type Quality } from "@/lib/device";
import { current, ORRERY_START, room, STOPS, TICKS, trueScale, type BodyName } from "@/lib/journey";
import { STOP_TEXTS } from "@/lib/stops";
import { SPOTS } from "@/lib/spots";
import { disposeTextures, loadOpening, type TextureSet } from "@/lib/textures";
import { nudge, poses, pull, putBack, remember, touch } from "@/lib/touch";
import { setReducedMotion, useReducedMotion } from "@/lib/useReducedMotion";
import { Crescent } from "./Crescent";
import { Menu } from "./Menu";

const loadScene = () => import("@/scene/Scene");
const Scene = dynamic(loadScene, { ssr: false });
// Fetched as soon as this file runs, alongside the textures. If it fails, the boundary below reports it.
if (typeof window !== "undefined") loadScene().catch(() => {});
const FADE = 320;

type Phase = "loading" | "ready" | "fallback";

/** If the 3D scene throws, the page carries on with the still image. */
class SceneBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Opens a hotspot's note in place of the stop's words, or closes the open one with null. */
function showNote(id: string | null, returnFocus = false) {
  const was = touch.open ? touch.spot : null;
  if (was) {
    const button = document.querySelector<HTMLElement>(`[data-spot="${was.id}"]`);
    button?.setAttribute("aria-expanded", "false");
    document.getElementById(`note-${was.id}`)?.classList.remove("is-open");
    button?.closest("[data-panel]")?.classList.remove("has-note");
    if (returnFocus) button?.focus({ preventScroll: true });
  }
  touch.open = false;
  if (!id) {
    if (was) putBack(!returnFocus);
    return;
  }
  remember();
  const button = document.querySelector<HTMLElement>(`[data-spot="${id}"]`)!;
  touch.spot = SPOTS.find((s) => s.id === id)!;
  touch.open = true;
  button.setAttribute("aria-expanded", "true");
  button.closest("[data-panel]")?.classList.add("has-note");
  const note = document.getElementById(`note-${id}`)!;
  note.classList.add("is-open");
  button.closest("[data-panel]")!.scrollTop = 0;
  note.focus({ preventScroll: true });
}

export function Experience({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("loading");
  const [loaded, setLoaded] = useState(0);
  const [quality, setQuality] = useState<Quality | null>(null);
  const [textures, setTextures] = useState<TextureSet | null>(null);
  const [still, setStill] = useState(false);
  const [faded, setFaded] = useState(false);
  const progress = useRef(0);
  const request = useRef<() => void>(() => {});
  const lenis = useRef<Lenis | null>(null);
  const line = useRef<HTMLDivElement>(null);
  const worlds = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; time: number; turning: boolean; touch: boolean } | null>(null);

  const ready = useCallback(() => setPhase((p) => (p === "loading" ? "ready" : p)), []);
  const fail = useCallback(() => setPhase("fallback"), []);

  // Choose quality and download the textures.
  useEffect(() => {
    setStill(isStill());
    if (!hasWebGL()) {
      fail();
      return;
    }
    const abort = new AbortController();
    const q = pickQuality();
    let set: TextureSet | null = null;
    setQuality(q);
    if (q.effects) import("@/scene/Effects").catch(() => {});
    loadOpening(q.textures, setLoaded, abort.signal)
      .then((t) => {
        if (abort.signal.aborted) return disposeTextures(t);
        set = t;
        setTextures(t);
      })
      .catch((error) => {
        if (abort.signal.aborted) return;
        console.warn("Orrery: showing the still version.", error);
        fail();
      });
    return () => {
      abort.abort();
      if (set) disposeTextures(set);
    };
  }, [fail]);

  // Scroll drives the camera. With reduced motion, the view changes once per stop with a cross-fade.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const sections = [...document.querySelectorAll<HTMLElement>("[data-stop]")];
    const panels = sections.map((s) => s.querySelector<HTMLElement>("[data-panel]"));
    let holds: { start: number; end: number }[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;
    let shown = -1;
    let marked = -1;

    // A stop is held for as long as its text stays pinned to the screen.
    const measure = () => {
      holds = sections.map((section, i) => {
        const start = section.getBoundingClientRect().top + window.scrollY;
        const hold = section.querySelector<HTMLElement>("[data-hold]");
        const panel = panels[i]!;
        if (hold) {
          panel.classList.remove("is-tight");
          const { paddingTop, paddingBottom } = getComputedStyle(hold);
          const tight = panel.offsetHeight > hold.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom) + 1;
          panel.classList.toggle("is-tight", tight);
          // Lenis leaves the wheel to a panel that scrolls.
          panel.toggleAttribute("data-lenis-prevent", tight);
          room[i] = panel.offsetTop / hold.offsetHeight;
        }
        return { start, end: hold ? start + section.offsetHeight - hold.offsetHeight : start + 1 };
      });
    };
    const timeAt = (y: number) => {
      let i = holds.length - 1;
      while (i > 0 && y < holds[i].start) i--;
      const { start, end } = holds[i];
      if (y <= end) return i * 2 + Math.max(0, (y - start) / (end - start));
      const next = holds[i + 1];
      return next ? i * 2 + 1 + (y - end) / (next.start - end) : i * 2 + 1;
    };

    const apply = () => {
      const time = timeAt(window.scrollY);
      const nearest = Math.min(sections.length - 1, Math.floor((time + 0.5) / 2));
      // The words appear as the camera settles and leave as it sets off.
      const here = reduced || Math.abs(time - nearest * 2 - 0.5) < 0.55 ? nearest : -1;
      panels.forEach((panel, i) => panel?.classList.toggle("is-here", i === here));
      sections.forEach((section, i) => section.classList.toggle("is-here", i === here));
      // A note belongs to its stop, so moving on closes it.
      if (touch.open && sections[here]?.id !== touch.spot?.body) showNote(null);
      if (nearest !== marked) {
        marked = nearest;
        document.querySelectorAll<HTMLElement>("[data-menu]").forEach((link) => {
          if (link.dataset.menu === sections[nearest].id) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      }
      if (line.current) {
        line.current.style.setProperty("--at", String(trueScale(reduced ? nearest * 2 : time)));
        line.current.classList.toggle("is-here", time > 1.6 && time < sections.length * 2 - 2.5);
      }
      worlds.current?.classList.toggle("is-here", here === sections.length - 1);
      if (!reduced) {
        progress.current = time;
        return;
      }
      if (nearest === shown) return;
      const first = shown === -1;
      shown = nearest;
      if (!first) setFaded(true);
      clearTimeout(timer);
      timer = setTimeout(() => {
        progress.current = nearest === 0 ? 0 : nearest * 2 + 0.6;
        request.current();
        setFaded(false);
      }, first ? 0 : FADE);
    };

    const trigger = ScrollTrigger.create({
      trigger: "#journey",
      start: "top top",
      end: "bottom bottom",
      onUpdate: apply,
      onRefresh: () => {
        measure();
        apply();
      },
    });
    measure();
    apply();

    if (reduced) {
      return () => {
        clearTimeout(timer);
        setFaded(false);
        trigger.kill();
      };
    }

    const smooth = new Lenis();
    const tick = (time: number) => smooth.raf(time * 1000);
    smooth.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenis.current = smooth;
    return () => {
      gsap.ticker.remove(tick);
      smooth.destroy();
      lenis.current = null;
      trigger.kill();
    };
  }, [reduced]);

  // The page can't scroll behind the loading screen.
  useEffect(() => {
    document.documentElement.classList.toggle("is-loading", phase === "loading");
    if (phase === "loading") lenis.current?.stop();
    else lenis.current?.start();
  }, [phase, reduced]);

  // "Begin" is a plain link to the next section, so it also works without this script.
  const onClick = (event: React.MouseEvent) => {
    const control = (event.target as HTMLElement).closest<HTMLElement>("[data-spot], [data-close]");
    if (control) {
      const id = control.dataset.spot;
      showNote(id && !(touch.open && touch.spot?.id === id) ? id : null, true);
      request.current();
      return;
    }
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[data-journey], a[data-world]");
    const target = link && document.querySelector<HTMLElement>(link.hash);
    if (!target) return;
    event.preventDefault();
    if (link.dataset.world) {
      // Flying back past every planet would be dizzying, so going back is a cut through black.
      const go = () => {
        current.lit = null;
        current.jump = 12;
        if (lenis.current) lenis.current.scrollTo(target, { immediate: true, force: true });
        else target.scrollIntoView({ behavior: "instant" });
        target.focus({ preventScroll: true });
      };
      if (reduced || phase !== "ready") return go();
      setFaded(true);
      setTimeout(() => {
        go();
        setTimeout(() => setFaded(false), 120);
      }, FADE);
      return;
    }
    if (lenis.current) lenis.current.scrollTo(target, { duration: 9, easing: (t) => (1 - Math.cos(Math.PI * t)) / 2 });
    else target.scrollIntoView();
    target.focus({ preventScroll: true });
  };

  /** Pointing at a world, or at its name, lights its orbit in the closing view. */
  const point = (event: React.SyntheticEvent) => {
    const world = (event.target as HTMLElement).closest<HTMLElement>("[data-world]")?.dataset.world;
    // Tabbing into the closing links scrolls straight there, so the camera cuts instead of racing.
    if (event.type === "focus" && world && (event.target as HTMLElement).closest(".back") && current.time < ORRERY_START) current.jump = 12;
    const lit = event.type === "blur" ? null : ((world ?? null) as BodyName | null);
    if (lit === current.lit) return;
    current.lit = lit;
    request.current();
  };

  /** Tabbing to a planet or hotspot at another stop takes the journey there. */
  const follow = (event: React.FocusEvent) => {
    point(event);
    if (phase !== "ready") return;
    const section = (event.target as HTMLElement).closest("[data-turn], [data-spot]")?.closest<HTMLElement>("[data-stop]");
    if (!section || section.classList.contains("is-here")) return;
    const near = Math.abs([...document.querySelectorAll("[data-stop]")].indexOf(section) - touch.stop) < 2;
    if (lenis.current && near) lenis.current.scrollTo(section, { duration: 2.2, force: true });
    else {
      current.jump = 12;
      if (lenis.current) lenis.current.scrollTo(section, { immediate: true, force: true });
      else section.scrollIntoView({ behavior: "instant" });
    }
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape" && touch.open) showNote(null, true);
    else if ((event.target as HTMLElement).matches("[data-turn]") && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const step = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[event.key];
      if (!step) return;
      event.preventDefault();
      if (touch.open) showNote(null);
      nudge(step[0], step[1]);
    } else return;
    request.current();
  };

  /*
   * Dragging. On touch screens the browser keeps every vertical swipe for scrolling (touch-action in
   * globals.css) and cancels the pointer; only sideways drags arrive here. A mouse can turn freely.
   */
  const grab = (event: React.PointerEvent) => {
    const target = event.target as HTMLElement;
    if (!target.matches("[data-turn]") || !event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, turning: false, touch: event.pointerType === "touch" };
  };
  const move = (event: React.PointerEvent) => {
    const d = drag.current;
    if (!d || event.pointerId !== d.id) return;
    const [dx, dy] = [event.clientX - d.x, event.clientY - d.y];
    if (!d.turning) {
      // Wait until the direction is clear, so the start of a scroll never nudges the planet.
      if (d.touch ? Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.15 : Math.hypot(dx, dy) < 3) return;
      d.turning = touch.held = true;
      const p = poses[STOPS[touch.stop].body];
      p.speed = [0, 0];
      p.owed = [0, 0];
      touch.back = [0, 0];
      if (touch.open) showNote(null);
      (event.target as HTMLElement).setPointerCapture(d.id);
      document.documentElement.classList.add("is-turning");
    } else pull(dx, d.touch ? 0 : dy, Math.max(0.004, (event.timeStamp - d.time) / 1000));
    Object.assign(d, { x: event.clientX, y: event.clientY, time: event.timeStamp });
    request.current();
  };
  const release = (event: React.PointerEvent) => {
    const d = drag.current;
    if (!d || event.pointerId !== d.id) return;
    drag.current = null;
    touch.held = false;
    document.documentElement.classList.remove("is-turning");
    // Held still before letting go: it stays where it was put.
    if (event.type === "pointercancel" || (d.turning && event.timeStamp - d.time > 90)) poses[STOPS[touch.stop].body].speed = [0, 0];
  };

  return (
    <div
      className={`experience is-${phase}${still ? " is-still" : ""}${reduced || phase === "fallback" ? "" : " is-moving"}`}
      onClick={onClick}
      onPointerOver={point}
      onFocus={follow}
      onBlur={point}
      onKeyDown={onKeyDown}
      onPointerDown={grab}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <div className={`stage${faded ? " is-faded" : ""}`} aria-hidden="true">
        {phase !== "fallback" && textures && quality && (
          <SceneBoundary onFail={fail}>
            <Scene
              textures={textures}
              quality={quality}
              progress={progress}
              request={request}
              reduced={reduced}
              still={still}
              onReady={ready}
              onFail={fail}
            />
          </SceneBoundary>
        )}
      </div>

      {phase !== "fallback" && (
        <button className="motion" type="button" aria-pressed={reduced} onClick={() => setReducedMotion(!reduced)}>
          Reduce motion
          <span className="switch" aria-hidden="true" />
        </button>
      )}
      <Menu />

      {children}

      {/* Over each world in the closing view. The list of names does the same job for keyboards and screen readers. */}
      {phase !== "fallback" && (
        <div className="worlds" ref={worlds} aria-hidden="true">
          {STOP_TEXTS.map(({ id, name }) => (
            <a key={id} href={`#${id}`} data-world={id} data-marker={id} tabIndex={-1}>
              <span>{name}</span>
            </a>
          ))}
        </div>
      )}

      <div className="line" ref={line} aria-hidden="true">
        <span>Sun</span>
        <div className="rail">
          {TICKS.map((at) => (
            <i key={at} style={{ left: `${at * 100}%` }} />
          ))}
          <b />
        </div>
        <span>Neptune</span>
      </div>

      <Crescent value={loaded} done={phase !== "loading"} />
    </div>
  );
}
