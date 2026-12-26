/**
 * The words at each stop.
 *
 * Sources, read in December 2026:
 * - NASA Planetary Fact Sheet (nssdc.gsfc.nasa.gov/planetary/factsheet), 13 November 2026:
 *   distances, day and year lengths, diameters, gravity, temperature, tilt, density
 * - NASA Science "Facts" pages (science.nasa.gov) for each body: everything else
 * Worked out from those figures: light times (distance / speed of light), 109 Earths (diameters),
 * 95% as wide (diameters), 38% gravity (3.7 / 9.8 m/s²).
 * 69% as dense as water (687 / 1000 kg/m3), Mercury's four laps (365.2 / 88 days).
 * Jupiter's moons: 115 on its NASA Science page (October 2026); the fact sheet still says 95.
 */
export type StopText = {
  id: string;
  name: string;
  line: string;
  text?: string;
  facts?: readonly (readonly [figure: string, meaning: string])[];
  light: string;
  /** Light time from the Sun, short enough for the menu. */
  away: string;
  /** Describes the still picture shown where 3D can't run. */
  picture: string;
  /** How to handle the 3D view. Only shown with it. */
  hint?: string;
};

export const STOP_TEXTS: readonly StopText[] = [
  {
    id: "sun",
    name: "The Sun",
    line: "The star that holds it all together",
    text: "Deep in its core, hydrogen fuses into helium. That reaction makes the light you'll follow from here to Neptune.",
    facts: [
      ["99.8%", "of all the mass in the solar system"],
      ["109", "Earths, side by side, would span its face"],
      ["5,500 °C", "at the visible surface"],
    ],
    light: "The line below is to scale. The scene above is not.",
    away: "",
    picture: "The Sun filling one side of the view, its orange surface grainy, with two dark sunspots.",
    hint: "Drag any world to turn it. Choose a ring to look closer.",
  },
  {
    id: "mercury",
    name: "Mercury",
    line: "Small, scorched and quick",
    text: "With almost no air to hold the heat, the smallest planet swings from 430 °C by day to −180 °C at night.",
    facts: [
      ["88 days", "to circle the Sun once"],
      ["176 days", "from one sunrise to the next"],
      ["No moons", "and only Venus can say the same"],
    ],
    light: "Sunlight takes 3 minutes to get here",
    away: "3 min",
    picture: "Mercury, grey and covered in craters, half in shadow.",
  },
  {
    id: "venus",
    name: "Venus",
    line: "A world sealed under cloud",
    text: "Below clouds of sulphuric acid, thick carbon dioxide traps the Sun's heat. The surface had to be mapped by radar.",
    facts: [
      ["464 °C", "on average, the hottest of any planet"],
      ["Backwards", "is how it spins, compared with most planets"],
      ["95%", "as wide as Earth"],
    ],
    light: "Sunlight takes 6 minutes to get here",
    away: "6 min",
    picture: "Venus, wrapped from pole to pole in pale yellow cloud.",
  },
  {
    id: "earth",
    name: "Earth",
    line: "The only place we know with someone looking back",
    text: "City lights give us away at night. The Moon, sliding past, helps to steady the planet's wobble.",
    facts: [
      ["71%", "of the surface is ocean"],
      ["23.4°", "of tilt, which gives us seasons"],
      ["Densest", "of all eight planets"],
    ],
    light: "Sunlight takes 8 minutes to get here",
    away: "8 min",
    picture: "Earth, half in daylight, with city lights on its night side and the Moon nearby.",
  },
  {
    id: "mars",
    name: "Mars",
    line: "A cold desert with a watery past",
    text: "Dry river valleys and lake beds show where water once flowed. The colour is rust: iron in the dust, slowly oxidised.",
    facts: [
      ["24.7 hours", "in a day, close to our own"],
      ["687 days", "in a year, nearly two of ours"],
      ["38%", "of the gravity on Earth"],
    ],
    light: "Sunlight takes 13 minutes to get here",
    away: "13 min",
    picture: "The rust-red curve of Mars, with a thin glow of air along its horizon.",
  },
  {
    id: "jupiter",
    name: "Jupiter",
    line: "Heavier than all the other planets combined",
    text: "Its stripes are cold, windy clouds of ammonia and water. The Great Red Spot is a storm bigger than Earth, watched for more than 300 years.",
    facts: [
      ["9.9 hours", "in a day, the shortest of any planet"],
      ["11", "Earths, side by side, would span it"],
      ["115 moons", "officially recognised so far"],
    ],
    light: "Sunlight takes 43 minutes to get here",
    away: "43 min",
    picture: "Jupiter's cream and orange stripes, with the Great Red Spot below its middle.",
  },
  {
    id: "saturn",
    name: "Saturn",
    line: "Rings of ice, vast but only metres thick",
    text: "Countless chunks of ice and rock reach 282,000 km out from the planet. The main rings are typically about 10 metres thick.",
    facts: [
      ["29.4 years", "to circle the Sun once"],
      ["10.7 hours", "in a day"],
      ["69%", "as dense as water, the least of any planet"],
    ],
    light: "Sunlight takes 80 minutes to get here",
    away: "80 min",
    picture: "Saturn and its wide, pale rings, the planet's shadow falling across them.",
  },
  {
    id: "uranus",
    name: "Uranus",
    line: "The planet on its side",
    text: "Something the size of Earth may have knocked it over long ago. Methane gas gives it that pale blue-green.",
    facts: [
      ["97.8°", "of tilt, so its rings stand almost upright"],
      ["84 years", "to circle the Sun once"],
      ["21 years", "of dark winter, for each half in turn"],
    ],
    light: "Sunlight takes 2 hours 39 minutes to get here",
    away: "2 h 39 min",
    picture: "Uranus, a smooth pale blue globe tipped on its side inside thin rings.",
  },
  {
    id: "neptune",
    name: "Neptune",
    line: "Where sunlight is four hours old",
    text: "Astronomers worked out where it had to be before anyone found it, in 1846. Dark storms appear in its clouds, then vanish.",
    facts: [
      ["2,000 km/h", "winds, and faster: the windiest world of all"],
      ["165 years", "to circle the Sun once"],
      ["30 times", "farther from the Sun than Earth is"],
    ],
    light: "Sunlight takes 4 hours 11 minutes to get here",
    away: "4 h 11 min",
    picture: "Neptune, deep blue, a lit crescent against the dark.",
  },
];

export const CLOSING_TEXT = {
  id: "orrery",
  name: "The whole machine",
  line: "Keep scrolling to turn it by one Earth year",
  /** Shown instead where the machine doesn't turn: reduced motion, or no 3D. */
  lineStill: "Every orbit, seen from above",
  text: "Mercury laps the Sun four times while Earth goes round once. Neptune hardly moves: its year lasts 165 of ours.",
  back: "Choose any world to go back",
  pace: "The pace is real.",
  light: "Sizes and distances are not to scale.",
};
