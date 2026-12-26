// Checks the camera route: no collisions, no jumps, sunlight where it was asked for.
// Run with: npm run check:route
import * as THREE from "three";
import { BODIES, FOV, LAST, newView, ORRERY_START, place, POSITIONS, room, STOPS, viewAt } from "../lib/journey.ts";

const STEP = 0.002;
const HALF = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
let failed = false;
const fail = (message) => {
  failed = true;
  console.log(`FAIL  ${message}`);
};

// The last one is a small phone, where the words leave little space above them.
for (const [aspect, free] of [[16 / 9, 0.3], [390 / 844, 0.5], [360 / 640, 0.36]]) {
  STOPS.forEach((_, i) => i && (room[i] = free));
  console.log(`\nScreen shape ${aspect.toFixed(2)}`);
  let before = null;
  const flights = STOPS.slice(1).map((s, i) => ({ to: `${STOPS[i].body} to ${s.body}`, clear: Infinity, near: "", turn: 0, lost: 0, n: 0 }));
  for (let time = 0; time <= LAST; time += STEP) {
    const v = viewAt(time, aspect, newView());
    if (![...v.position, ...v.quaternion, v.x, v.y].every(Number.isFinite)) fail(`not a number at ${time.toFixed(3)}`);
    const i = Math.floor(time / 2);
    const flying = time - i * 2 > 1;
    let clearest = Infinity;
    for (const [name, home] of Object.entries(BODIES)) {
      const at = new THREE.Vector3();
      const drawn = place(name, time, aspect, at);
      const c = v.position.distanceTo(at) / (time > ORRERY_START ? drawn : home.radius);
      clearest = Math.min(clearest, c);
      if (flying && c < flights[i].clear) Object.assign(flights[i], { clear: c, near: name });
    }
    if (clearest < 1.3) fail(`too close to a surface at ${time.toFixed(3)} (${clearest.toFixed(2)} radii)`);
    if (before) {
      const turn = THREE.MathUtils.radToDeg(before.quaternion.angleTo(v.quaternion));
      if (flying) flights[i].turn = Math.max(flights[i].turn, turn / STEP);
      
    }
    if (flying) {
      // Is either end of the flight on screen? If not, only stars show.
      const seen = [STOPS[i].body, STOPS[i + 1].body].some((b) => {
        const p = POSITIONS[b].clone().sub(v.position).applyQuaternion(v.quaternion.clone().invert());
        const r = BODIES[b].radius / Math.abs(p.z) / HALF;
        return p.z < 0 && Math.abs(p.x / -p.z / HALF / aspect + v.x) < 1 + r / aspect && Math.abs(p.y / -p.z / HALF + v.y) < 1 + r;
      });
      flights[i].n++;
      if (!seen) flights[i].lost++;
    }
    before = v;
  }
  for (const f of flights) if (f.turn > 420) fail(`${f.to}: the view turns too fast (${f.turn.toFixed(0)})`);
  for (const f of flights)
    console.log(`${f.to.padEnd(18)} closest ${f.clear.toFixed(2)} radii (${f.near})  fastest turn ${f.turn.toFixed(0)} deg per flight  empty sky ${Math.round((100 * f.lost) / f.n)}%`);
  // In the closing view every world must be on screen, above the words on tall screens.
  for (const held of [0, 0.25, 0.5, 0.75, 1]) {
    const v = viewAt(LAST - 1 + held, aspect, newView());
    for (const name of Object.keys(BODIES)) {
      const p = new THREE.Vector3();
      const r = place(name, LAST - 1 + held, aspect, p);
      p.sub(v.position).applyQuaternion(v.quaternion.clone().invert());
      const [x, y, size] = [p.x / -p.z / HALF / aspect + v.x, p.y / -p.z / HALF + v.y, r / -p.z / HALF];
      const low = aspect < 1 ? 1 - 2 * free : -0.86;
      if (Math.abs(x) + size / aspect > 1 || y + size > 1 || y - size < low) fail(`closing view: ${name} is out of place (${x.toFixed(2)}, ${y.toFixed(2)})`);
    }
  }
  STOPS.forEach((s, i) => {
    if (s.body === "sun") return;
    for (const [held, light] of [[0, s.light[0]], [1, s.light[1]]]) {
      const v = viewAt(i * 2 + held * 0.99999, aspect, newView());
      const seen = POSITIONS[s.body].clone().negate().normalize().applyQuaternion(v.quaternion.clone().invert());
      const off = THREE.MathUtils.radToDeg(seen.angleTo(new THREE.Vector3(...light)));
      if (off > 0.5) fail(`${s.body}: sunlight is ${off.toFixed(1)} degrees from where it should be`);
    }
  });
}
console.log(failed ? "\nRoute has problems." : "\nRoute is clear.");
process.exit(failed ? 1 : 0);
