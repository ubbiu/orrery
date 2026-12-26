// Generated stand-ins for textures that haven't been downloaded yet.
// Each group runs in its own worker thread, so they are made side by side.
import { parentPort, workerData } from "node:worker_threads";

/* ---------- noise ---------- */
const hash = (x, y, z) => {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const noise = (x, y, z) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let u = x - i, v = y - j, w = z - k;
  u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w);
  return mix(
    mix(mix(hash(i, j, k), hash(i + 1, j, k), u), mix(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v),
    mix(mix(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), mix(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v),
    w,
  );
};
const fbm = (x, y, z, o) => {
  let s = 0, a = 0.5, t = 0;
  for (let i = 0; i < o; i++) {
    s += a * noise(x, y, z); t += a; a *= 0.5;
    x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 5.3;
  }
  return s / t;
};
const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

const direction = (c, j, W, H) => {
  const th = (Math.PI * (j + 0.5)) / H, ph = (2 * Math.PI * (c + 0.5)) / W, s = Math.sin(th);
  return [-Math.cos(ph) * s, Math.cos(th), Math.sin(ph) * s];
};
function paint(W, H, channels, pixel) {
  const data = Buffer.alloc(W * H * channels);
  for (let j = 0, i = 0; j < H; j++)
    for (let c = 0; c < W; c++, i++) {
      const v = pixel(...direction(c, j, W, H), i);
      if (channels === 1) data[i] = Math.round(255 * clamp(v));
      else for (let k = 0; k < 3; k++) data[i * 3 + k] = Math.round(Math.min(255, Math.max(0, v[k])));
    }
  return { data, width: W, height: H, channels };
}

/** Bowls with raised rims, bright splashes around the young ones. Many small, few large. */
function craters(W, H, count, seed, largest) {
  const height = new Float32Array(W * H), rays = new Float32Array(W * H);
  let s = seed;
  const rnd = () => hash((s = (s + 1) | 0), seed, 17);
  for (let n = 0; n < count; n++) {
    const y = rnd() * 2 - 1, ph = rnd() * 2 * Math.PI, q = Math.sqrt(1 - y * y);
    const cx = -Math.cos(ph) * q, cz = Math.sin(ph) * q;
    const r = Math.min(largest, 0.0045 / Math.pow(rnd() + 0.0015, 0.62));
    const young = rnd() > 0.965 && r > 0.012;
    const reach = r * (young ? 7 : 1.7);
    const row = (Math.acos(y) / Math.PI) * H, dj = Math.ceil((reach / Math.PI) * H) + 1;
    for (let j = Math.max(0, Math.floor(row - dj)); j <= Math.min(H - 1, row + dj); j++) {
      const sin = Math.sin((Math.PI * (j + 0.5)) / H);
      const dc = Math.min(W / 2, Math.ceil((reach / (2 * Math.PI * Math.max(sin, 0.02))) * W) + 1);
      const mid = Math.floor((ph / (2 * Math.PI)) * W);
      for (let c = mid - dc; c < mid + dc; c++) {
        const cc = ((c % W) + W) % W, [px, py, pz] = direction(cc, j, W, H);
        const d = Math.hypot(px - cx, py - y, pz - cz) / r;
        const i = j * W + cc, depth = Math.min(1, 0.35 + r * 9);
        if (d < 1) height[i] += (smooth(0.35, 1, d) * 1.35 - 1) * depth * 0.6;
        else if (d < 1.7) height[i] += (1 - smooth(1, 1.7, d)) * 0.21 * depth;
        if (young && d < 7) {
          const a = Math.atan2(py - y, (px - cx) * cz - (pz - cz) * cx);
          rays[i] += Math.pow(noise(a * 5 + 40, n, 3), 2) * (1 - smooth(0.6, 7, d)) * 1.3;
        }
      }
    }
  }
  return { height, rays };
}

/** A colour for each latitude, given as [sine of latitude, colour] from south to north. */
const bandColour = (table, l) => {
  let i = 1;
  while (i < table.length - 1 && l > table[i][0]) i++;
  const [[a, from], [b, to]] = [table[i - 1], table[i]];
  return mix3(from, to, smooth(a, b, l));
};
const JUPITER = [
  [-1, [112, 106, 106]], [-0.75, [150, 140, 132]], [-0.6, [198, 184, 162]], [-0.5, [166, 138, 114]], [-0.43, [224, 210, 186]],
  [-0.33, [182, 120, 84]], [-0.17, [148, 88, 60]], [-0.1, [232, 216, 188]], [0.07, [240, 228, 202]], [0.14, [156, 92, 60]],
  [0.27, [178, 116, 80]], [0.34, [228, 212, 186]], [0.45, [186, 154, 126]], [0.55, [208, 192, 168]], [0.72, [152, 144, 138]], [1, [108, 108, 114]],
];
const SATURN = [
  [-1, [150, 134, 104]], [-0.7, [186, 164, 122]], [-0.45, [206, 182, 134]], [-0.3, [190, 160, 112]], [-0.14, [222, 200, 152]], [0.05, [238, 220, 176]],
  [0.18, [206, 178, 128]], [0.32, [224, 202, 154]], [0.5, [196, 172, 126]], [0.7, [180, 164, 128]], [0.92, [150, 146, 126]], [1, [120, 126, 120]],
];

/** Distance on the globe, in radians, from a real place given in degrees. */
const from = (lat, lon) => {
  const a = (lat * Math.PI) / 180, b = ((lon + 180) * Math.PI) / 180;
  const [px, py, pz] = [-Math.cos(b) * Math.cos(a), Math.sin(a), Math.sin(b) * Math.cos(a)];
  return (x, y, z) => Math.acos(Math.min(1, x * px + y * py + z * pz));
};

/* ---------- groups ---------- */
const GROUPS = {
  earth() {
    const W = 2048, H = 1024, height = new Float32Array(W * H);
    const night = Buffer.alloc(W * H), clouds = Buffer.alloc(W * H), ocean = Buffer.alloc(W * H);
    const day = paint(W, H, 3, (x, y, z, i) => {
      const e = fbm(x * 1.7 + 9, y * 1.7, z * 1.7, 8);
      const land = smooth(0.512, 0.52, e);
      const q = fbm(x * 3 + 20, y * 3, z * 3, 5);
      const lat = Math.abs(y);
      const dry = smooth(0.42, 0.62, q + 0.22 * (1 - Math.abs(lat - 0.4) * 4));
      let col = mix3([6, 18, 44], [18, 62, 92], smooth(0.44, 0.518, e));
      let ground = mix3([38, 58, 28], [168, 134, 88], dry);
      ground = mix3(ground, [92, 84, 66], smooth(0.62, 0.72, lat));
      ground = mix3(ground, [122, 108, 92], smooth(0.62, 0.75, e));
      col = mix3(col, ground, land);
      const ice = smooth(0.86, 0.92, lat + (q - 0.5) * 0.18);
      col = mix3(col, [232, 238, 244], ice);
      ocean[i] = Math.round(255 * (1 - land) * (1 - ice));
      const cities = Math.pow(noise(x * 90, y * 90, z * 90), 5) * 3 * smooth(0.46, 0.62, noise(x * 7, y * 7, z * 7));
      const coast = 1 - smooth(0.52, 0.6, e) * 0.6;
      night[i] = Math.round(255 * clamp(cities * land * coast * (1 - ice) * (1 - dry * 0.6)));
      const w1 = fbm(x * 2 + 40, y * 2, z * 2, 4) - 0.5, w2 = fbm(x * 2, y * 2 + 60, z * 2, 4) - 0.5;
      const cl = fbm(x * 2.8 + w1 * 2.6, y * 4.6 + w2 * 1.8, z * 2.8 - w1 * 2.2, 8);
      clouds[i] = Math.round(255 * Math.pow(smooth(0.47, 0.8, cl), 1.1));
      height[i] = land * (e - 0.5) * (0.5 + fbm(x * 12, y * 12, z * 12, 4));
      return col;
    });
    const normal = Buffer.alloc(W * H * 3);
    for (let j = 0, i = 0; j < H; j++)
      for (let c = 0; c < W; c++, i++) {
        const l = height[j * W + ((c + W - 1) % W)], r = height[j * W + ((c + 1) % W)];
        const u = height[Math.max(0, j - 1) * W + c], d = height[Math.min(H - 1, j + 1) * W + c];
        const nx = (l - r) * 26, ny = (d - u) * 26, n = Math.hypot(nx, ny, 1);
        normal.set([nx / n, ny / n, 1 / n].map((v) => Math.round((v * 0.5 + 0.5) * 255)), i * 3);
      }
    const grey = (data) => ({ data, width: W, height: H, channels: 1 });
    return {
      "earth-day": day, "earth-night": grey(night), "earth-clouds": grey(clouds), "earth-ocean": grey(ocean),
      "earth-normal": { data: normal, width: W, height: H, channels: 3 },
    };
  },
  sky: () => ({
    // A soft, dusty band around a tilted plane
    "milky-way": paint(2048, 1024, 3, (x, y, z) => {
      const b = x * 0.45 + y * 0.8 + z * 0.4;
      const band = Math.exp(-b * b * 22) * (0.35 + 0.9 * fbm(x * 5, y * 5, z * 5, 6));
      const dust = smooth(0.45, 0.65, fbm(x * 4 + 9, y * 4, z * 4, 6)) * Math.exp(-b * b * 90);
      const g = Math.max(0, band * (1 - dust * 0.85)) * 120;
      return [g, g * 0.93, g * 0.92];
    }),
  }),
  sun() {
    const spots = [[0.3, 0.9, 0.05], [0.24, 1.02, 0.028], [-0.32, 2.6, 0.045], [-0.28, 2.7, 0.022], [0.22, 4.1, 0.05], [0.2, 4.22, 0.026], [-0.18, 5.3, 0.04], [0.34, 5.9, 0.03]]
      .map(([y, ph, r]) => [-Math.cos(ph) * Math.sqrt(1 - y * y), y, Math.sin(ph) * Math.sqrt(1 - y * y), r]);
    return {
      sun: paint(2048, 1024, 1, (x, y, z) => {
        const w = fbm(x * 3, y * 3, z * 3, 3) - 0.5;
        const plage = Math.exp(-Math.pow((Math.abs(y) - 0.28) * 5, 2)) * smooth(0.5, 0.75, fbm(x * 5 + w * 3, y * 7, z * 5, 6));
        let v = 0.54 + (fbm(x * 8 + w * 2, y * 8, z * 8 - w * 2, 6) - 0.5) * 0.46 + (noise(x * 95, y * 95, z * 95) - 0.5) * 0.22 + plage * 0.35;
        for (const [sx, sy, sz, r] of spots) {
          const d = (Math.hypot(x - sx, y - sy, z - sz) / r) * (1 + (noise(x * 60, y * 60, z * 60) - 0.5) * 0.7);
          v *= mix(0.12, 1, 0.55 * smooth(0.35, 0.5, d) + 0.45 * smooth(0.8, 1.05, d));
        }
        return v;
      }),
    };
  },
  mercury() {
    const W = 2048, H = 1024, { height, rays } = craters(W, H, 9000, 57, 0.13);
    // The Caloris Basin, where it really is: brighter plains inside broken rings of mountains
    const caloris = from(30.5, 170);
    return {
      mercury: paint(W, H, 3, (x, y, z, i) => {
        const plains = smooth(0.42, 0.62, fbm(x * 1.9 + 4, y * 1.9, z * 1.9, 5));
        const d = caloris(x, y, z) / 0.318 + (fbm(x * 9, y * 9, z * 9, 4) - 0.5) * 0.2;
        const rings = Math.exp(-Math.pow((d - 1) * 14, 2)) + 0.55 * Math.exp(-Math.pow((d - 0.72) * 20, 2)) - 0.6 * Math.exp(-Math.pow((d - 0.88) * 14, 2));
        const v = 96 + mix(plains * 34, 44, smooth(1, 0.9, d)) + (fbm(x * 14, y * 14, z * 14, 5) - 0.5) * 46 + height[i] * 48 * (d < 1 ? 0.7 : 1) + Math.min(1, rays[i]) * 30 + rings * 26;
        return [v * 1.03, v * 0.97, v * 0.9];
      }),
    };
  },
  moon() {
    const W = 1024, H = 512, { height, rays } = craters(W, H, 3200, 384, 0.09);
    return {
      moon: paint(W, H, 3, (x, y, z, i) => {
        const sea = smooth(0.5, 0.6, fbm(x * 1.5 + 12, y * 1.5, z * 1.5, 5)) * smooth(-0.2, 0.3, z + x * 0.4);
        const v = 150 - sea * 66 + (fbm(x * 12, y * 12, z * 12, 4) - 0.5) * 34 + height[i] * 44 * (1 - sea * 0.6) + Math.min(1, rays[i]) * 30;
        return [v, v * 0.985, v * 0.955];
      }),
    };
  },
  venus: () => ({
    "venus-clouds": paint(2048, 1024, 3, (x, y, z) => {
      // Clouds race round the equator, dragging the bands into a sideways Y.
      const ph = Math.atan2(z, -x), lag = Math.abs(y) * 2.1;
      const cx = -Math.cos(ph + lag), cz = Math.sin(ph + lag), q = Math.sqrt(1 - y * y);
      const w = fbm(cx * q * 2, y * 5, cz * q * 2, 5) - 0.5;
      const broad = fbm(cx * q * 1.3 + w * 1.4, y * 4.2 + w, cz * q * 1.3, 5);
      const fine = fbm(cx * q * 5 + w * 4, y * 22 + w * 5, cz * q * 5, 5);
      const v = smooth(0.28, 0.74, broad * 0.68 + fine * 0.32);
      return mix3(mix3([176, 124, 66], [226, 186, 122], smooth(0, 0.55, v)), [250, 234, 198], smooth(0.4, 1, v));
    }),
    // Radar brightness in the usual amber: dark lava plains, bright broken highlands, and Maxwell Montes
    "venus-surface": (() => {
      const maxwell = from(65, 3);
      return paint(2048, 1024, 3, (x, y, z) => {
        const w = fbm(x * 3, y * 3, z * 3, 4) - 0.5;
        const high = smooth(0.52, 0.64, fbm(x * 1.7 + 71 + w * 0.6, y * 2.1, z * 1.7 + w * 0.6, 6));
        const cracks = Math.pow(1 - Math.abs(2 * fbm(x * 8 + w * 3, y * 8, z * 8 - w * 3, 5) - 1), 7);
        const grain = fbm(x * 26, y * 26, z * 26, 4);
        const peak = smooth(0.13, 0.05, maxwell(x, y, z) + w * 0.09);
        const v = clamp(0.2 + high * 0.3 + cracks * (0.2 + high * 0.25) + (grain - 0.5) * 0.4 + peak * 0.5);
        return mix3(mix3([44, 16, 6], [190, 92, 30], smooth(0, 0.6, v)), [255, 206, 128], smooth(0.5, 1, v));
      });
    })(),
  }),
  jupiter: () => ({
    jupiter: paint(2048, 1024, 3, (x, y, z) => {
      const ph = Math.atan2(z, -x), lat = Math.asin(y);
      // The Great Red Spot, sitting in a pale hollow. Position matches the storm in OuterPlanets.tsx.
      const dx = Math.atan2(Math.sin(ph - 2), Math.cos(ph - 2)) * Math.cos(lat), dy = lat + 0.384;
      const e = Math.hypot(dx / 0.19, dy / 0.1);
      const wake = Math.exp(-Math.pow((dy - 0.03) * 9, 2)) * smooth(0, 0.3, -dx) * smooth(1.5, 0.3, -dx);
      const w = fbm(x * 3, y * 9, z * 3, 5) - 0.5, curl = fbm(x * 9 + w * 6, y * 26, z * 9 - w * 6, 6) - 0.5;
      const l = y + w * 0.05 + curl * (0.035 + wake * 0.12) + Math.sign(dy) * Math.exp(-e * e * 0.5) * 0.04;
      let col = bandColour(JUPITER, l);
      const thread = fbm(x * 5 + w * 5, y * 70 + curl * 9, z * 5, 5) - 0.5;
      col = col.map((v) => v * (1 + thread * 0.34 + curl * 0.22));
      col = mix3(col, [232, 214, 186], smooth(1.6, 1.1, e) * 0.85);
      const turn = Math.atan2(dy / 0.1, dx / 0.19) + e * 5;
      const swirl = fbm(Math.cos(turn) * 1.6 + 9, Math.sin(turn) * 1.6, e * 4, 4) - 0.5;
      return mix3(col, [188 + swirl * 70, 88 + swirl * 60, 58 + swirl * 50], smooth(1.08, 0.92, e));
    }),
  }),
  saturn: () => ({
    saturn: paint(2048, 1024, 3, (x, y, z) => {
      const w = fbm(x * 2, y * 7, z * 2, 4) - 0.5;
      const thread = fbm(x * 1.5 + w * 2, y * 54, z * 1.5, 5) - 0.5;
      let col = bandColour(SATURN, y + w * 0.022).map((v) => v * (1 + thread * 0.13));
      // The six-sided jet stream around the north pole, near 77 degrees
      if (y > 0.9) {
        const a = Math.atan2(z, x), side = Math.PI / 3, r = Math.acos(y) * (Math.cos((((a % side) + side) % side) - side / 2) / 0.95);
        col = mix3(col, [124, 118, 96], smooth(0.23, 0.215, r) * 0.55);
        col = mix3(col, [236, 222, 180], Math.exp(-Math.pow((r - 0.226) / 0.009, 2)) * 0.7);
        col = mix3(col, [70, 62, 48], smooth(0.05, 0.02, Math.acos(y)) * 0.7);
      }
      return col;
    }),
    // One line of the rings from the inner edge (1.24 Saturn radii) to the outer (2.27).
    "saturn-ring": (() => {
      const W = 2048, data = Buffer.alloc(W * 4 * 4);
      for (let c = 0; c < W; c++) {
        const r = 1.24 + (1.03 * (c + 0.5)) / W;
        const fine = noise(r * 420, 3, 1) * 0.55 + noise(r * 110, 9, 1) * 0.45;
        const inB = smooth(1.522, 1.532, r) * smooth(1.953, 1.948, r), inA = smooth(2.022, 2.028, r) * smooth(2.27, 2.267, r), inC = smooth(1.24, 1.26, r) * (1 - inB) * smooth(1.6, 1.5, r);
        let alpha = inC * (0.1 + 0.2 * fine) + inB * (0.72 + 0.28 * fine) + inA * (0.56 + 0.16 * fine) + smooth(1.95, 1.96, r) * smooth(2.02, 2.01, r) * 0.07 * fine;
        alpha *= 1 - 0.94 * smooth(0.0035, 0.0022, Math.abs(r - 2.214));
        const tone = 0.7 + 0.3 * fine - inC * 0.25 - inA * 0.12;
        for (let j = 0; j < 4; j++) data.set([232 * tone, 212 * tone, 178 * tone, 255 * alpha].map((v) => Math.round(clamp(v / 255) * 255)), (j * W + c) * 4);
      }
      return { data, width: W, height: 4, channels: 4 };
    })(),
  }),
  uranus: () => ({
    uranus: paint(1024, 512, 3, (x, y, z) => {
      const haze = smooth(0.25, 0.95, y) * 0.55, soft = fbm(x, y * 9, z, 4) - 0.5;
      return mix3([142, 198, 208], [206, 232, 232], haze + 0.22).map((v) => v * (1 + soft * 0.05));
    }),
  }),
  neptune: () => ({
    neptune: paint(2048, 1024, 3, (x, y, z) => {
      const ph = Math.atan2(z, -x), lat = Math.asin(y);
      const w = fbm(x * 2, y * 6, z * 2, 4) - 0.5, thread = fbm(x * 2.5 + w * 3, y * 22, z * 2.5, 5);
      let col = mix3([44, 84, 168], [92, 142, 214], smooth(0.3, 0.72, thread * 0.55 + 0.45 * fbm(x + 5, y * 5, z, 3)));
      col = mix3(col, [48, 78, 146], smooth(0.6, 1, Math.abs(y)) * 0.7);
      const dx = Math.atan2(Math.sin(ph - 2), Math.cos(ph - 2)) * Math.cos(lat), dy = lat + 0.35;
      const e = Math.hypot(dx / 0.2, dy / 0.085);
      col = mix3(col, [26, 48, 112], smooth(1.25, 0.5, e) * 0.85);
      // Bright methane clouds: a cap under the dark spot, and thin streaks elsewhere
      const cap = smooth(0.5, 0, Math.abs(dy + 0.115 + dx * dx * -1.1) / 0.03) * smooth(0.22, 0.05, Math.abs(dx));
      const streak = smooth(0.66, 0.8, fbm(x * 3 + w * 4, y * 34 + 8, z * 3, 5)) * smooth(0.75, 0.45, Math.abs(y));
      return mix3(col, [232, 240, 250], clamp(cap * (0.4 + thread * 0.7) + streak * 0.7));
    }),
  }),
  mars() {
    const W = 2048, H = 1024, { height } = craters(W, H, 3600, 687, 0.06);
    const olympus = from(18.65, -133.8);
    return {
      mars: paint(W, H, 3, (x, y, z, i) => {
        const w = fbm(x * 2, y * 2, z * 2, 4) - 0.5;
        const basalt = smooth(0.5, 0.64, fbm(x * 1.6 + 31 + w, y * 2.4 + w, z * 1.6, 7)) * (1 - smooth(0.55, 0.8, Math.abs(y)));
        const dust = fbm(x * 7 + w * 3, y * 9, z * 7, 6);
        let col = mix3([164, 88, 48], [214, 142, 90], smooth(0.32, 0.68, dust));
        col = mix3(col, [82, 50, 38], basalt * 0.86);
        // Valles Marineris, a long branching canyon near the equator
        const ph = Math.atan2(z, -x), along = smooth(-0.6, -0.45, ph - 1.98) * (1 - smooth(0.42, 0.6, ph - 1.98));
        const bed = Math.abs(y + 0.1 + (fbm(x * 5, y * 5, z * 5, 5) - 0.5) * 0.2);
        const canyon = along * (1 - smooth(0.006, 0.02, bed));
        col = mix3(col, [66, 34, 24], canyon * 0.8);
        // Olympus Mons: a broad pale shield, a cliff round its foot and a crater on top
        const o = olympus(x, y, z) + (dust - 0.5) * 0.02;
        col = mix3(col, [206, 146, 100], smooth(0.095, 0.02, o) * 0.85);
        col = col.map((v) => v * (1 - 0.3 * dust * Math.exp(-Math.pow((o - 0.09) / 0.007, 2)) - 0.45 * smooth(0.016, 0.01, o) + 0.16 * Math.exp(-Math.pow((o - 0.02) / 0.006, 2))));
        const relief = height[i] * 34 * (1 - basalt * 0.4) * smooth(0.05, 0.12, o) + (fbm(x * 24, y * 24, z * 24, 4) - 0.5) * 40;
        col = col.map((v) => v + relief);
        return mix3(col, [238, 230, 222], smooth(0.93, 0.95, Math.abs(y) + (dust - 0.5) * 0.06));
      }),
    };
  },
};

parentPort?.postMessage(GROUPS[workerData]());
