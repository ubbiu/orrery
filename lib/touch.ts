import * as THREE from "three";
import { axisOnScreen, BODIES, current, FOV, moonAt, newView, place, room, STOPS, wideness, type BodyName, type View } from "./journey";
import { onGlobe, SPOTS, type Spot } from "./spots";

/**
 * Turning the planets by hand, and looking closer at a hotspot.
 *
 * Each world can spin about its own axis without limit, and its pole can lean a little towards or away
 * from the viewer. Together they feel like holding a globe, but nothing ends up upside down.
 */

const HALF = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const LEAN = 0.85;
const { clamp, damp, lerp } = THREE.MathUtils;

export type Pose = {
  /** The planet's own tilt, and the turn it has on arrival. Set by the scene. */
  tilt: THREE.Quaternion;
  base: number;
  /** Speed of its own slow turning, in radians a second. */
  rate: number;
  squash: number;
  /** What has been added by hand or by time, in radians. */
  spin: number;
  lean: number;
  /** Speed left over from a drag, and turns still to make from the keyboard. */
  speed: [spin: number, lean: number];
  owed: [spin: number, lean: number];
  /** The results: how to turn the globe about its axis, and how to hold the whole planet. */
  turn: number;
  hold: THREE.Quaternion;
};
export const poses = Object.fromEntries(
  Object.keys(BODIES).map((name): [string, Pose] => [
    name,
    { tilt: new THREE.Quaternion(), base: 0, rate: 0, squash: 1, spin: 0, lean: 0, speed: [0, 0], owed: [0, 0], turn: 0, hold: new THREE.Quaternion() },
  ]),
) as Record<BodyName, Pose>;

/** Which stop is on screen, and what is being done to it. */
export const touch = {
  stop: 0,
  held: false,
  /** The open hotspot. It stays set while the view eases back, as `weight` falls to 0. */
  spot: null as Spot | null,
  open: false,
  weight: 0,
  /** How the planet was held before a note turned it, and how far it still has to go back. */
  before: null as [spin: number, lean: number] | null,
  back: [0, 0] as [spin: number, lean: number],
  /** The planet's axis as it runs across the screen, and the planet's size there in pixels. */
  axis: [0, 1] as [number, number],
  px: 300,
};

/** Call as a note opens, before it turns the planet. */
export function remember() {
  const p = poses[STOPS[touch.stop].body];
  touch.before ??= [p.spin + touch.back[0], p.lean + touch.back[1]];
  touch.back = [0, 0];
}
/** Call once it has closed: eases the planet back, unless the visitor has taken hold of it. */
export function putBack(taken: boolean) {
  const p = poses[STOPS[touch.stop].body];
  touch.back = touch.before && !taken ? [touch.before[0] - p.spin, touch.before[1] - p.lean] : [0, 0];
  touch.before = null;
}

const azimuth = (v: { x: number; z: number }) => Math.atan2(v.x, v.z);

/** The turn that has a world's first hotspot facing the visitor on arrival. */
export function arrival(body: BodyName, tilt: THREE.Quaternion, held = 0.3) {
  const spot = SPOTS.find((s) => s.body === body && s.arrive);
  if (!spot || spot.at.on !== "ground") return 0;
  const stop = STOPS.findIndex((s, i) => i > 0 && s.body === body);
  const facing = axisOnScreen(stop, spot.arrive!, held).applyQuaternion(tilt.clone().invert());
  const [x, , z] = onGlobe(spot.at);
  return azimuth(facing) - azimuth({ x, z });
}

/** Turns the world on screen as if a point on it were pulled this far. Pixels, with y pointing down. */
export function pull(dx: number, dy: number, seconds = 0) {
  const p = poses[STOPS[touch.stop].body];
  const [ax, ay] = touch.axis;
  const spin = (dx * ay + dy * ax) / touch.px;
  const lean = (dx * ax - dy * ay) / touch.px;
  p.spin += spin;
  // The pole gets heavier as it nears the end of its reach.
  p.lean = clamp(p.lean + lean * (lean * p.lean > 0 ? 1 - Math.abs(p.lean) / LEAN : 1), -LEAN, LEAN);
  if (seconds > 0) {
    const k = Math.min(1, seconds * 20);
    p.speed[0] = lerp(p.speed[0], clamp(spin / seconds, -5, 5), k);
    p.speed[1] = lerp(p.speed[1], clamp(lean / seconds, -2, 2), k);
  }
}
/** The same from the keyboard: one step right or down. */
export function nudge(right: number, down: number) {
  const p = poses[STOPS[touch.stop].body];
  const [ax, ay] = touch.axis;
  const step = 0.26;
  touch.back = [0, 0];
  p.owed[0] += (right * ay + down * ax) * step;
  p.owed[1] += (right * ax - down * ay) * step;
}

const v1 = new THREE.Vector3();
const v2 = new THREE.Vector3();
const v3 = new THREE.Vector3();
const q1 = new THREE.Quaternion();
const spare = newView();

/** Halfway between the viewer and the Sun: the best-lit place that still faces the screen. */
function showcase({ body, show, night }: Spot, view: View, out: THREE.Vector3) {
  if (show) return out.set(...show).normalize();
  place(body, current.time, current.aspect, out);
  if (body === "sun") return out.set(0, 0, 1);
  out.negate().normalize().applyQuaternion(q1.copy(view.quaternion).invert());
  if (night) out.negate();
  out.z += night ? 2 : 1;
  return out.normalize();
}

/** Moves every world's turn on by one frame. Call after the camera's place is known. */
export function stepTurns(delta: number, view: View, still: boolean) {
  const { time } = current;
  touch.stop = Math.min(STOPS.length - 1, Math.floor((time + 0.5) / 2));
  touch.weight = still ? +touch.open : damp(touch.weight, +touch.open, 3.2, delta);
  if (!touch.open && touch.weight < 0.002) {
    touch.weight = 0;
    touch.spot = null;
  }

  for (const name of Object.keys(poses) as BodyName[]) {
    const p = poses[name];
    const away = Math.min(...STOPS.map((s, i) => (s.body === name && !s.closing ? Math.abs(time - i * 2 - 0.5) : Infinity)));
    const here = STOPS[touch.stop].body === name && !STOPS[touch.stop].closing;
    if (away > 1.4) {
      if (here) touch.back = [0, 0];
      // Out of sight, so the next visit starts afresh.
      p.spin = p.lean = p.speed[0] = p.speed[1] = p.owed[0] = p.owed[1] = 0;
    } else {
      const { spot } = touch;
      const pinned = here && touch.open && spot?.at.on === "ground";
      if (!still && !(here && (touch.held || touch.open))) p.spin += p.rate * delta;
      if (!touch.held) {
        p.spin += p.speed[0] * delta;
        p.lean += p.speed[1] * delta;
        const fade = still ? 0 : Math.exp(-3.2 * delta);
        p.speed[0] *= fade;
        p.speed[1] *= fade;
      }
      for (const k of [0, 1] as const) {
        const part = still ? p.owed[k] : p.owed[k] * (1 - Math.exp(-9 * delta));
        p.owed[k] -= part;
        if (k) p.lean += part;
        else p.spin += part;
        if (here && !touch.held && !touch.open) {
          const step = still ? touch.back[k] : touch.back[k] * (1 - Math.exp(-3.4 * delta));
          touch.back[k] -= step;
          if (k) p.lean += step;
          else p.spin += step;
        }
      }
      if (away > 0.75) p.lean = still ? 0 : damp(p.lean, 0, 2.5, delta);
      p.lean = clamp(p.lean, -LEAN, LEAN);

      if (pinned && spot?.at.on === "ground") {
        // Bring the place round to where it is best seen.
        const to = showcase(spot, view, v1);
        const [x, y, z] = onGlobe(spot.at);
        const inTilt = v2.copy(to).applyQuaternion(view.quaternion).applyQuaternion(q1.copy(p.tilt).invert());
        let spin = azimuth(inTilt) - azimuth({ x, z }) - p.base;
        spin = p.spin + Math.atan2(Math.sin(spin - p.spin), Math.cos(spin - p.spin));
        const seen = v3.set(x, y, z).applyAxisAngle(v2.set(0, 1, 0), p.base + spin).applyQuaternion(p.tilt)
          .applyQuaternion(q1.copy(view.quaternion).invert());
        const [ax, ay] = touch.axis;
        const along = (v: THREE.Vector3) => Math.atan2(v.x * ax + v.y * ay, v.z);
        const lean = clamp(along(to) - along(seen), -1, 1);
        p.spin = still ? spin : damp(p.spin, spin, 3.4, delta);
        p.lean = still ? lean : damp(p.lean, lean, 3.4, delta);
      }
    }

    p.turn = p.base + p.spin;
    p.hold.copy(p.tilt);
    if (here || p.lean) {
      const axis = v1.set(0, 1, 0).applyQuaternion(p.tilt).applyQuaternion(q1.copy(view.quaternion).invert());
      const long = Math.hypot(axis.x, axis.y);
      const [ax, ay] = long > 0.05 ? [axis.x / long, axis.y / long] : [0, 1];
      if (here) touch.axis = [ax, ay];
      if (p.lean) p.hold.premultiply(q1.setFromAxisAngle(v2.set(-ay, ax, 0).applyQuaternion(view.quaternion), p.lean));
    }
  }
}

/** Where a hotspot is in the scene. Returns false if it is on the far side, or not there at all. */
export function locate(spot: Spot, view: View, out: THREE.Vector3): boolean {
  const { time, aspect } = current;
  const { at, body } = spot;
  if (at.on === "moon") return moonAt(time, aspect, out, spare);
  const p = poses[body];
  const radius = place(body, time, aspect, v2);
  if (at.on === "ground") {
    out.set(...onGlobe(at));
    out.applyAxisAngle(v3.set(0, 1, 0), p.turn).applyQuaternion(p.hold);
    const toEye = v3.copy(view.position).sub(v2).addScaledVector(out, -radius).normalize();
    const facing = out.dot(toEye);
    // Flattened at the poles, along with its planet.
    const north = v3.set(0, 1, 0).applyQuaternion(p.hold);
    out.addScaledVector(north, out.dot(north) * (p.squash - 1));
    out.multiplyScalar(radius).add(v2);
    return facing > 0.08;
  }
  if (at.on === "ring") {
    const north = v3.set(0, 1, 0).applyQuaternion(p.hold);
    out.set(...at.along, 0).applyQuaternion(view.quaternion);
    out.addScaledVector(north, -out.dot(north)).normalize().multiplyScalar(radius * at.r).add(v2);
    return true;
  }
  const w = wideness(aspect);
  const [x, y] = [lerp(at.tall[0], at.wide[0], w), lerp(at.tall[1], at.wide[1], w)];
  // The visible edge is a little nearer than the middle of the planet.
  const near = radius / view.position.distanceTo(v2);
  out.set(x, y, 0).normalize().multiplyScalar(Math.sqrt(1 - near * near)).setZ(near);
  out.applyQuaternion(view.quaternion).multiplyScalar(radius * 1.008).add(v2);
  return true;
}

/** Where the picture lands on screen before it is shifted, from -1 to 1. */
export function flat(point: THREE.Vector3, view: View) {
  const p = v3.copy(point).sub(view.position).applyQuaternion(q1.copy(view.quaternion).invert());
  return [p.x / -p.z / HALF / current.aspect, p.y / -p.z / HALF, -p.z] as const;
}

/** Shifts and enlarges the view so that the open hotspot sits in the space beside its note. */
export function lookCloser(view: View): number {
  const { spot, weight } = touch;
  if (!spot || !weight) return 1;
  locate(spot, view, v1);
  const [x, y] = flat(v1, view);
  const w = wideness(current.aspect);
  const zoom = lerp(1, spot.zoom, weight);
  // The words stand on the other side from the planet, or below it on tall screens.
  const side = spot.across ?? (STOPS[touch.stop].wide[0] < 0 ? -0.45 : 0.42);
  view.x = lerp(view.x, lerp(0, side, w) - zoom * x, weight);
  view.y = lerp(view.y, lerp(1 - (room[touch.stop] ?? 0.5), 0.04, w) - (spot.below ?? 0) * lerp(room[touch.stop] ?? 0.5, 1, w) - zoom * y, weight);
  return zoom;
}