# Orrery

A guided 3D journey through the solar system.

- `npm run dev` starts the site at http://localhost:3000
- `npm run textures` rebuilds the textures (see below)
- `npm run stills` photographs every stop for browsers without 3D (run `npm run build` first; needs Edge or Chrome)
- `npm run check:route` checks the camera path for collisions and sudden turns
- `npm run build`, then `npm start`, runs the finished version
- `npm run build:pages` builds the version for GitHub Pages into `out/`, which goes on the `gh-pages` branch

## Textures

Download these into `textures-src/`, keeping the file names, then run `npm run textures`.
Any file that is missing is replaced by a generated placeholder.

From https://www.solarsystemscope.com/textures/ (CC BY 4.0, credit "Solar System Scope"):

- `8k_earth_daymap.jpg`
- `8k_earth_nightmap.jpg`
- `8k_earth_clouds.jpg`
- `8k_earth_normal_map.tif`
- `8k_earth_specular_map.tif`
- `8k_stars_milky_way.jpg`
- `2k_sun.jpg`
- `8k_mercury.jpg`
- `4k_venus_atmosphere.jpg`
- `2k_venus_surface.jpg`
- `2k_moon.jpg`
- `8k_mars.jpg`
- `8k_jupiter.jpg`
- `8k_saturn.jpg`
- `8k_saturn_ring_alpha.png`
- `2k_uranus.jpg`
- `2k_neptune.jpg`

The opening view loads the Earth and Milky Way files. Every other world loads as you approach it,
and the closing view uses small thumbnails. Those later maps are KTX2, which stays compressed in graphics memory;
Earth's opening maps are WebP, which downloads faster. The credit appears in the closing view once any real file is in place.

After adding the real maps, run `npm run build` and `npm run stills` so the still pictures match. Then check `RED_SPOT` and `DARK_SPOT` in `lib/spots.ts`: both storms are painted on the
pictures, so their places depend on them. The other hotspots use real coordinates.

## Words and facts

All the text for the stops is in `lib/stops.ts`, and the hotspots with their notes are in `lib/spots.ts`. Both list their
NASA sources at the top.

## Moving around

- Drag a planet to turn it. On touch screens sideways drags turn it and vertical swipes always scroll.
- Tab reaches each planet and its hotspots in order. Arrow keys turn the planet, Enter opens a hotspot, Escape closes it.
- The Planets menu goes to any stop.

## Test addresses

- `/?quality=low`, `medium` or `high` forces the phone, thin-laptop or desktop version
- `/?webgl=off` shows the version for browsers without WebGL (the same pictures appear with scripts turned off)
- `/?still` hides the interface, for making the fallback pictures

