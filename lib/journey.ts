import * as THREE from "three";

/**
 * The route. Everything here is plain maths, so it can be tested without a browser.
 *
 * Journey time is one number. Stop i is held from 2i to 2i + 1,
 * and the flight to the next stop runs from 2i + 1 to 2i + 2.
 */

export const FOV = 28;
const HALF = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const Y = new THREE.Vector3(0, 1, 0);
const { lerp, smoothstep, clamp } = THREE.MathUtils;

type Vec3 = readonly [number, number, number];
/** Centre and radius of the body on screen, where 1 is half the screen. */
type Frame = readonly [x: number, y: number, r: number];

/** Distance from the Sun and radius in scene units. Both are compressed, not to scale. */
export const BODIES = {
  sun: { distance: 0, angle: 0, radius: 5 },
  mercury: { distance: 40, angle: 10, radius: 0.4 },
  venus: { distance: 64, angle: 32, radius: 0.95 },
  earth: { distance: 90, angle: 55, radius: 1 },
  mars: { distance: 122, angle: 74, radius: 0.55 },
  jupiter: { distance: 178, angle: 96, radius: 4 },
  saturn: { distance: 246, angle: 116, radius: 3.4 },
  uranus: { distance: 318, angle: 134, radius: 2 },
  neptune: { distance: 392, angle: 150, radius: 1.95 },
} as const;
export type BodyName = keyof typeof BODIES;

type Stop = {
  body: BodyName;
  /** Meant to be larger than the frame, so it is moved but never shrunk to fit. */
  overflows?: boolean;
  /** The last stop, seen from far above. */
  closing?: boolean;
  /** How far rings reach above and below the globe on screen, in planet radii. */
  reach?: number;
  /** Swings the camera over the planet during the stop, in degrees around the line to the Sun. */
  swing?: readonly [number, number];
  wide: Frame;
  tall: Frame;
  /** Direction of sunlight as seen on screen (right, up, towards the viewer), on arrival and on leaving. */
  light: readonly [Vec3, Vec3];
};

export const STOPS: readonly Stop[] = [
  { body: "earth", wide: [0.56, -0.28, 1.02], tall: [0.3, 0.42, 0.4], light: [[-0.75, 0.45, 0.38], [-0.75, 0.45, 0.38]] },
  { body: "sun", overflows: true, wide: [-0.72, -0.15, 1.25], tall: [-0.35, 0.62, 0.72], light: [[0, 0, 1], [0, 0, 1]] },
  // The Sun burns just outside the frame, then the lit side turns into view.
  { body: "mercury", wide: [0.34, 0.02, 0.42], tall: [0.2, 0.4, 0.3], light: [[-0.68, 0.12, -0.71], [-0.93, 0.15, 0.3]] },
  { body: "venus", wide: [0.44, 0.04, 0.72], tall: [0, 0.4, 0.38], light: [[-0.6, 0.3, 0.7], [-0.3, 0.3, 0.9]] },
  // From behind: city lights first, then sunrise along the edge.
  { body: "earth", wide: [-0.62, -0.5, 1.15], tall: [-0.1, 0.36, 0.5], light: [[-0.62, 0.55, -0.62], [-0.8, 0.55, 0.05]] },
  { body: "mars", wide: [0.05, -2.02, 2.05], tall: [0.15, 0.42, 0.42], light: [[-0.7, 0.6, 0.05], [-0.65, 0.6, 0.25]] },
  { body: "jupiter", overflows: true, wide: [0.84, 0.02, 1.45], tall: [0.6, 0.5, 0.62], light: [[0.7, 0.27, 0.58], [0.46, 0.18, 0.84]] },
  // The camera crosses the plane of the rings: they thin to a line, then open out.
  { body: "saturn", swing: [0, 34], reach: 1.1, wide: [0.48, -0.06, 0.35], tall: [0, 0.4, 0.185], light: [[-0.85, 0.2, 0.42], [-0.75, 0.2, 0.62]] },
  // The view rolls until the rings stand almost upright.
  { body: "uranus", reach: 2.02, wide: [-0.42, 0.06, 0.4], tall: [0, 0.4, 0.21], light: [[0.12, 0.66, 0.66], [0.38, 0.12, 0.88]] },
  // The Sun shares the frame, no more than a bright star, before Neptune's day side turns into view.
  { body: "neptune", wide: [0.5, -0.12, 0.36], tall: [0.15, 0.38, 0.28], light: [[-0.2, 0.15, -0.95], [-0.8, 0.3, 0.35]] },
  // The whole machine, from above. Its frame gives the widest orbit instead of a globe.
  { body: "sun", closing: true, wide: [0.4, 0, 0.57], tall: [0, 0, 0.9], light: [[0, 0, 1], [0, 0, 1]] },
];
const CLOSING = STOPS.length - 1;
/** Which side the Sun is seen from. This angle keeps the turn away from Earth short. */
const SUN_SIDE = THREE.MathUtils.degToRad(150);
export const LAST = (STOPS.length - 1) * 2 + 1;

export const POSITIONS = Object.fromEntries(
  Object.entries(BODIES).map(([name, { distance, angle }]) => {
    const a = THREE.MathUtils.degToRad(angle);
    return [name, new THREE.Vector3(Math.cos(a) * distance, 0, Math.sin(a) * distance)];
  }),
) as Record<BodyName, THREE.Vector3>;

export type View = { position: THREE.Vector3; quaternion: THREE.Quaternion; x: number; y: number };
type Pose = { position: THREE.Vector3; back: THREE.Vector3; up: THREE.Vector3; x: number; y: number };

/**
 * The camera direction that puts sunlight at the wanted angle on screen.
 * The Sun really is the only light, so the camera moves around the planet, not the light.
 */
function facing(body: BodyName, light: Vec3, swing = 0) {
  if (body === "sun") {
    const back = new THREE.Vector3(Math.cos(SUN_SIDE), 0, Math.sin(SUN_SIDE));
    return { back, up: Y.clone() };
  }
  const l = new THREE.Vector3(...light).normalize();
  const toSun = POSITIONS[body].clone().negate().normalize();
  const side = l.x < 0 ? 1 : -1;
  const s = Math.hypot(l.x, l.y);
  const across = Y.clone().cross(toSun).multiplyScalar(side);
  across.applyAxisAngle(toSun, THREE.MathUtils.degToRad(swing));
  const back = toSun.clone().multiplyScalar(l.z).addScaledVector(across, s);
  const a = toSun.clone().addScaledVector(back, -l.z).divideScalar(s);
  const b = back.clone().cross(a);
  return { back, up: a.multiplyScalar(l.y / s).addScaledVector(b, l.x / s) };
}

/**
 * Share of the screen height left free above the words at each stop, measured from the page.
 * On tall screens the planet is fitted into that space, however small the phone.
 */
export const room: number[] = [];
const wordsTop = (index: number) => 1 - 2 * (room[index] ?? 1);

/** 0 on a phone held upright, 1 on a wide screen. */
export const wideness = (aspect: number) => smoothstep(aspect, 0.8, 1.45);

/** Looking down on every orbit. Tall screens look more steeply, to use the height they have. */
function overview(wide: Frame, tall: Frame, w: number, aspect: number): Pose {
  const free = room[CLOSING] ?? 0.5;
  const above = THREE.MathUtils.degToRad(lerp(58, 36, w));
  const across = THREE.MathUtils.degToRad(196);
  const back = new THREE.Vector3(Math.cos(above) * Math.cos(across), Math.sin(above), Math.cos(above) * Math.sin(across));
  const up = Y.clone().addScaledVector(back, -back.y).normalize();
  const r = lerp(Math.min(tall[2] * aspect, free * 0.92), Math.min(wide[2] * aspect, 1.15), w);
  return {
    position: back.clone().multiplyScalar(ORRERY.neptune.distance / (r * HALF)),
    back,
    up,
    x: lerp(tall[0], wide[0], w),
    y: lerp(1 - free - 0.05, wide[1], w),
  };
}

function pose(index: number, held: number, aspect: number): Pose {
  const { body, wide, tall, light, swing = [0, 0], reach = 1 } = STOPS[index];
  const w = wideness(aspect);
  if (index === CLOSING) return overview(wide, tall, w, aspect);
  // Narrow phones: keep the planet in proportion to the width.
  let fit = tall[2] * Math.min(1.5, aspect / 0.47);
  if (room[index] && !STOPS[index].overflows) fit = Math.min(fit, (room[index] * 0.84) / reach);
  const above = Math.max(tall[1], wordsTop(index) + 0.07 + fit * 1.05 * reach);
  const [x, y] = [lerp(tall[0], wide[0], w), lerp(above, wide[1], w)];
  const r = lerp(fit, wide[2], w) * (index ? 1 + held * 0.05 : 1);
  const l = light[0].map((v, i) => lerp(v, light[1][i], smoothstep(held, 0, 1))) as unknown as Vec3;
  const { back, up } = facing(body, l, lerp(swing[0], swing[1], smoothstep(held, 0, 1)));
  const distance = BODIES[body].radius / Math.sin(Math.atan(r * HALF));
  return { position: POSITIONS[body].clone().addScaledVector(back, distance), back, up, x, y };
}

const aim = ({ back, up }: Pose) =>
  new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().cross(back), up, back));

/** Speed grows with distance from either end, so planets recede and arrive evenly instead of popping. */
function travel(t: number, k: number) {
  const half = (u: number) => (Math.exp(k * 2 * u) - 1) / (Math.exp(k) - 1) / 2;
  return t < 0.5 ? half(t) : 1 - half(1 - t);
}

/** Where the camera is, and how the picture is shifted, at any moment of the journey. */
export function viewAt(time: number, aspect: number, out: View): View {
  const now = clamp(time, 0, LAST);
  const index = Math.floor(now / 2);
  const part = now - index * 2;
  const a = pose(index, Math.min(part, 1), aspect);
  const position = out.position.copy(a.position);
  out.quaternion.copy(aim(a));
  out.x = a.x;
  out.y = a.y;

  if (part > 1) {
    const b = pose(index + 1, 0, aspect);
    const from = STOPS[index].body;
    const to = STOPS[index + 1].body;
    const t = smoothstep(part - 1, 0, 1);
    const length = a.position.distanceTo(b.position);
    const near = Math.min(a.position.distanceTo(POSITIONS[from]), b.position.distanceTo(POSITIONS[to]));
    const u = travel(t, clamp(Math.log(length / near), 1, 4.5));

    // Pull back from one body and settle in front of the next, passing through neither.
    // Leaving Earth, a longer straight pull lets it dwindle to a point of light first.
    const c1 = a.position.clone().addScaledVector(a.back, length * (index ? 0.28 : 0.6));
    const c2 = b.position.clone().addScaledVector(b.back, length * 0.28);
    const v = 1 - u;
    position
      .multiplyScalar(v * v * v)
      .addScaledVector(c1, 3 * v * v * u)
      .addScaledVector(c2, 3 * v * u * u)
      .addScaledVector(b.position, u * u * u);

    // One steady rotation. The path leaves and arrives in a straight line, so each body stays in
    // frame without tracking it. Tracking would whip the view round when flying between two planets.
    const w = index ? smoothstep(part - 1, 0.08, 0.94) : smoothstep(part - 1, 0.36, 0.95);
    if (index === 0) {
      // The exception: keep Earth in place until it is only a point. This turn is short, so it is safe.
      const toEarth = POSITIONS.earth.clone().sub(position).normalize();
      out.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(a.back.clone().negate(), toEarth));
    }
    if (index + 1 === CLOSING) {
      // The last flight turns to the Sun early and keeps it in view, to watch the machine assemble.
      const back = position.clone().normalize();
      const up = Y.clone().addScaledVector(back, -back.y).normalize();
      const turn = smoothstep(part - 1, 0.04, 0.6);
      out.quaternion.slerp(aim({ ...b, back, up }), turn);
      out.x = lerp(a.x, b.x, turn);
      out.y = lerp(a.y, b.y, turn);
      return out;
    }
    out.quaternion.slerp(aim(b), w);
    out.x = lerp(a.x, b.x, w);
    out.y = lerp(a.y, b.y, w);
  }

  return out;
}

/** The moment being drawn, set by the camera each frame. */
export const current: { time: number; aspect: number; lit: BodyName | null; jump: number; warming: boolean } = {
  time: 0,
  aspect: 1.6,
  /** The world being pointed at in the closing view. */
  lit: null,
  /** Frames left in which the camera should cut to its place instead of gliding there. */
  jump: 0,
  /** True for the first frames, while every material is prepared. */
  warming: true,
};

/**
 * How large a body is drawn, from 0 to 1. Worlds that aren't on the current leg shrink to points
 * of light, so the compressed distances don't crowd the frame with neighbours.
 */
const FAR = 0.12;
function presence(body: BodyName, time: number) {
  const now = clamp(time, 0, LAST);
  const index = Math.floor(now / 2);
  const t = now - index * 2 - 1;
  if (STOPS[index].body === body) return lerp(1, FAR, smoothstep(t, 0.6, 1));
  if (STOPS[index + 1]?.body === body) return lerp(FAR, 1, smoothstep(t, 0, 0.45));
  return FAR;
}

/**
 * The closing view, evenly spaced so that every world can be told apart.
 * Periods in days are from NASA's Planetary Fact Sheet, so the planets keep their real pace.
 */
export const ORRERY: Record<BodyName, { distance: number; angle: number; radius: number; period: number }> = {
  sun: { distance: 0, angle: 0, radius: 20, period: Infinity },
  mercury: { distance: 58, angle: 150, radius: 6, period: 88 },
  venus: { distance: 96, angle: -40, radius: 9.5, period: 224.7 },
  earth: { distance: 136, angle: 215, radius: 10, period: 365.2 },
  mars: { distance: 176, angle: 80, radius: 8, period: 687 },
  jupiter: { distance: 232, angle: 20, radius: 21, period: 4331 },
  saturn: { distance: 292, angle: 262, radius: 16, period: 10747 },
  uranus: { distance: 344, angle: 118, radius: 13, period: 30589 },
  neptune: { distance: 392, angle: 170, radius: 13, period: 59800 },
};
/** The moment in the last flight when the worlds start moving into their places. */
export const ORRERY_START = CLOSING * 2 - 0.75;

/** Puts a world where it belongs at this moment, and returns the radius to draw it at. */
export function place(body: BodyName, time: number, aspect: number, out: THREE.Vector3) {
  const home = BODIES[body];
  const m = smoothstep(time, ORRERY_START, CLOSING * 2);
  if (m === 0) {
    out.copy(POSITIONS[body]);
    return home.radius * (body === "sun" ? 1 : presence(body, time));
  }
  const end = ORRERY[body];
  // Scrolling through the last stop turns the machine by one Earth year, anticlockwise from above.
  const days = clamp(time - CLOSING * 2, 0, 1) * ORRERY.earth.period;
  const angle = THREE.MathUtils.degToRad(lerp(home.angle, end.angle, m) - (360 * days) / end.period);
  const distance = lerp(home.distance, end.distance, m);
  out.set(Math.cos(angle) * distance, 0, Math.sin(angle) * distance);
  const from = home.radius * (body === "sun" || body === "neptune" ? 1 : FAR);
  return lerp(from, end.radius * lerp(1.5, 1, wideness(aspect)), m);
}

/**
 * Places the Moon while the journey is at Earth. It crosses the frame behind the planet as you scroll.
 * Returns false when it shouldn't be drawn.
 */
export function moonAt(time: number, aspect: number, out: THREE.Vector3, view: View) {
  const stop = STOPS.findIndex((s, i) => i > 0 && s.body === "earth");
  if (time < stop * 2 - 0.5 || time > stop * 2 + 1.5) return false;
  const t = clamp(time - stop * 2, 0, 1);
  viewAt(stop * 2 + t * 0.99999, aspect, view);
  const w = wideness(aspect);
  const x = lerp(lerp(1, 0.8, t), lerp(0.86, 0.5, t), w);
  const y = lerp(Math.min(-0.1, wordsTop(stop)) + lerp(0.13, 0.06, t), lerp(0.42, 0.62, t), w);
  const depth = lerp(15, 8.5, w);
  out.set((x - view.x) * aspect * HALF * depth, (y - view.y) * HALF * depth, -depth);
  out.applyQuaternion(view.quaternion).add(view.position);
  return true;
}

/** Turns an axis given as it should look on screen, at one moment of a stop, into world space. */
export function axisOnScreen(index: number, axis: Vec3, held = 0.5): THREE.Vector3 {
  const view = viewAt(index * 2 + held, 1.6, newView());
  return new THREE.Vector3(...axis).normalize().applyQuaternion(view.quaternion);
}

export const newView = (): View => ({ position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), x: 0, y: 0 });

/** Mean distance from the Sun in millions of km: NASA Planetary Fact Sheet, 13 November 2026. */
const TRUE_DISTANCE: Record<BodyName, number> = {
  sun: 0, mercury: 57.9, venus: 108.2, earth: 149.6, mars: 228, jupiter: 778.5, saturn: 1432, uranus: 2867, neptune: 4515,
};

/** Position along the true-scale line, from 0 at the Sun to 1 at Neptune. */
export function trueScale(time: number) {
  // The line is hidden in the closing view, so it rests at Neptune.
  const now = clamp(time, 0, CLOSING * 2 - 1);
  const index = Math.floor(now / 2);
  const at = (i: number) => TRUE_DISTANCE[STOPS[i].body] / TRUE_DISTANCE.neptune;
  const t = smoothstep(now - index * 2 - 1, 0, 1);
  return t > 0 ? lerp(at(index), at(index + 1), t) : at(index);
}
export const TICKS = (Object.keys(BODIES) as BodyName[]).map((b) => TRUE_DISTANCE[b] / TRUE_DISTANCE.neptune);
