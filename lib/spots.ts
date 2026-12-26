import type { BodyName } from "./journey";

/**
 * The hotspots: where each one is pinned, and the note it opens.
 *
 * Sources, read in December 2026, all NASA:
 * - Sunspots, corona: science.nasa.gov/sun/sunspots, imagine.gsfc.nasa.gov (corona)
 * - Caloris Basin and polar ice: MESSENGER pages, Photojournal
 * - Venus: science.nasa.gov/venus/venus-facts (pressure), Pioneer Venus and Magellan pages (Maxwell Montes)
 * - Tokyo: Earth Observatory 148728. The Moon: eclipse.gsfc.nasa.gov/SEhelp/ApolloLaser.html. Air: spaceplace.nasa.gov/troposphere
 * - Mars: "How Big Is It?" (Olympus Mons), Earth/Mars comparison poster (Valles Marineris)
 * - Jupiter: JPL PIA25011 and the Juno release on the Great Red Spot, which has narrowed from two Earths to 1.3
 * - Saturn: "The Great Divide" (4,800 km), "Saturn's Hexagon in Motion"
 * - Uranus: science.nasa.gov/uranus/facts, Hubble's decade of tracking the outer planets
 * - Neptune: Hubble dark spot pages, "Neptune's Disappearing Clouds Linked to the Solar Cycle"
 * Worked out: Olympus Mons is nearly three Everests (25 / 8.85 km).
 */

type Vec3 = readonly [number, number, number];
type Vec2 = readonly [number, number];
export type Anchor =
  /** A real place, in degrees north and east. */
  | { on: "ground"; lat: number; lon: number }
  /** A distance out along the rings, in planet radii, in this direction on screen. */
  | { on: "ring"; r: number; along: Vec2 }
  /** The edge of the disc, in this direction on screen. */
  | { on: "edge"; wide: Vec2; tall: Vec2 }
  | { on: "moon" };

export type Spot = {
  id: string;
  body: BodyName;
  name: string;
  text: string;
  at: Anchor;
  /** Where on the disc this place faces when the journey arrives (right, up, towards the viewer). */
  arrive?: Vec3;
  /** Where it should face once chosen. Left out, it turns to where the sunlight shows it best. */
  show?: Vec3;
  /** Where it sits across a wide screen once chosen, from -1 to 1. */
  across?: number;
  /** How far it sits below the usual place, as a share of half the screen. */
  below?: number;
  /** Best seen by night. */
  night?: boolean;
  /** How much closer the view moves. */
  zoom: number;
};

/*
 * These two are painted on the maps, so their places depend on the picture. They match the generated
 * placeholders: check both once the real Jupiter and Neptune maps are in.
 */
export const RED_SPOT = { lat: -22, lon: -65.4 };
export const DARK_SPOT = { lat: -20, lon: -65.4 };

export const SPOTS: readonly Spot[] = [
  {
    id: "sunspots", body: "sun", name: "Sunspots", zoom: 1.35,
    at: { on: "ground", lat: 17.5, lon: -128.4 }, arrive: [0.52, 0.22, 0.82], show: [0.45, 0.1, 0.89],
    text: "Magnetic knots choke the heat rising from below. A sunspot looks dark only because it is about 2,000 °C cooler than its surroundings. Many are wider than Earth.",
  },
  {
    id: "corona", body: "sun", name: "The corona", zoom: 1.3,
    at: { on: "edge", wide: [0.75, 0.66], tall: [0.72, -0.69] },
    text: "The Sun's outer atmosphere is far hotter than its surface: about a million degrees. Why is one of the great open questions about our star.",
  },
  {
    id: "caloris", body: "mercury", name: "Caloris Basin", zoom: 1.5,
    at: { on: "ground", lat: 30.5, lon: 170 }, arrive: [-0.62, 0.36, 0.7],
    text: "Something huge struck here, probably about 3.8 billion years ago. The scar is around 1,550 km across, on a planet only 4,879 km wide.",
  },
  {
    id: "polar-ice", body: "mercury", name: "Polar ice", zoom: 1.6,
    at: { on: "ground", lat: 85.8, lon: 62.9 }, show: [-0.6, 0.55, 0.58],
    text: "Some craters at the poles never see the Sun. Even on this scorched world, radar and the MESSENGER spacecraft found signs of water ice in their shadows.",
  },
  {
    id: "under-clouds", body: "venus", name: "Beneath the clouds", zoom: 1.2,
    at: { on: "ground", lat: 8, lon: -38 }, arrive: [-0.12, -0.06, 0.99],
    text: "Radar sees through to a surface of old lava. The air there presses about 93 times harder than at sea level on Earth. The toughest landers lasted around two hours.",
  },
  {
    id: "maxwell", body: "venus", name: "Maxwell Montes", zoom: 1.5,
    at: { on: "ground", lat: 65, lon: 3 },
    text: "The highest mountains on Venus stand about 11 km above its average surface, higher than Everest rises above the sea.",
  },
  {
    id: "city-lights", body: "earth", name: "City lights", zoom: 1.05, night: true,
    at: { on: "ground", lat: 35.7, lon: 139.7 }, arrive: [0.2, 0.42, 0.88],
    text: "This is Japan at night, with Tokyo the brightest knot of all. From orbit you can follow its expressways as strings of light.",
  },
  {
    id: "blue-line", body: "earth", name: "The thin blue line", zoom: 1.6,
    at: { on: "edge", wide: [-0.15, 0.99], tall: [-0.5, 0.86] },
    text: "Everything that breathes lives inside this glow. Three-quarters of the air lies in the lowest layer, on average only 12 km deep.",
  },
  {
    id: "moon", body: "earth", name: "The Moon", zoom: 2.5,
    at: { on: "moon" },
    text: "It is drifting away from us by about 3.8 cm a year. We know because Apollo astronauts left mirrors there, and we still bounce lasers off them.",
  },
  {
    id: "olympus", body: "mars", name: "Olympus Mons", zoom: 1.1,
    at: { on: "ground", lat: 18.65, lon: -133.8 }, arrive: [-0.554, 0.576, 0.596],
    text: "The tallest volcano we know of rises about 25 km, nearly three times the height of Everest, on a base some 600 km wide.",
  },
  {
    id: "valles", body: "mars", name: "Valles Marineris", zoom: 1.1,
    at: { on: "ground", lat: -7, lon: -86 },
    text: "This system of canyons runs for about 4,000 km, long enough to cross the United States. In places it is about 7 km deep.",
  },
  {
    id: "red-spot", body: "jupiter", name: "Great Red Spot", zoom: 1.1, show: [-0.3, -0.14, 0.94], across: 0.5,
    at: { on: "ground", ...RED_SPOT }, arrive: [-0.4, -0.37, 0.84],
    text: "In 1979 two Earths would have fitted across this storm. Today it is about 1.3 Earths wide and still shrinking. The Juno probe found that it reaches hundreds of kilometres down.",
  },
  {
    id: "bands", body: "jupiter", name: "Opposing winds", zoom: 1.1, show: [-0.3, 0.12, 0.94], across: 0.5,
    at: { on: "ground", lat: 9, lon: -93 },
    text: "Neighbouring stripes are jet streams blowing in opposite directions, east then west. Juno traced them about 3,000 km below the cloud tops.",
  },
  {
    id: "cassini", body: "saturn", name: "Cassini Division", zoom: 1.3, across: 0.62, below: 0.4,
    at: { on: "ring", r: 1.985, along: [0.35, -1] },
    text: "This dark gap is about 4,800 km wide. The moon Mimas keeps it clear: ice that strays here circles twice for each lap Mimas makes, and is tugged away.",
  },
  {
    id: "hexagon", body: "saturn", name: "The hexagon", zoom: 1.35, show: [-0.1, 0.62, 0.78], across: 0.5,
    at: { on: "ground", lat: 82, lon: 0 }, arrive: [0, 0.97, 0.24],
    text: "Around the north pole runs a jet stream with six sides. It is wider than two Earths, and its winds blow at about 320 km/h.",
  },
  {
    id: "narrow-rings", body: "uranus", name: "Dark rings", zoom: 1.2, below: 0.6,
    at: { on: "ring", r: 2.006, along: [0, -1] },
    text: "Uranus has 13 known rings, most of them narrow and dark. Nobody saw them until 1977, when a star blinked on and off as the planet passed in front of it.",
  },
  {
    id: "pole", body: "uranus", name: "The bright pole", zoom: 1.4,
    at: { on: "ground", lat: 84, lon: 0 },
    text: "The north pole is turning to face the Sun for its long summer. Hubble has watched its bright cap grow stronger, year after year.",
  },
  {
    id: "dark-spot", body: "neptune", name: "A dark storm", zoom: 1.7,
    at: { on: "ground", ...DARK_SPOT }, arrive: [-0.55, -0.12, 0.83],
    text: "Voyager 2 photographed a great dark storm in 1989. When Hubble looked again in 1994, it had gone. New ones have come and gone since.",
  },
  {
    id: "methane-clouds", body: "neptune", name: "Methane clouds", zoom: 1.7,
    at: { on: "ground", lat: 24, lon: -40 },
    text: "Bright wisps of frozen methane float high above the blue. They seem to come and go with the Sun's 11-year cycle, even at this distance.",
  },
];
export const spotsOf = (id: string) => SPOTS.filter((s) => s.body === id);

/** A place as a point on a globe of radius 1, matching the way maps are wrapped round it. */
export function onGlobe({ lat, lon }: { lat: number; lon: number }): Vec3 {
  const [a, b] = [(lat * Math.PI) / 180, ((lon + 180) * Math.PI) / 180];
  return [-Math.cos(b) * Math.cos(a), Math.sin(a), Math.sin(b) * Math.cos(a)];
}
/** The same place on a flat map: across, then down, as shares of its size. */
export const onMap = ({ lat, lon }: { lat: number; lon: number }): Vec2 => [(lon + 180) / 360, (90 - lat) / 180];