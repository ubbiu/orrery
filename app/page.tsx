import { BASE } from "@/lib/base";
import { Experience } from "@/components/Experience";
import { spotsOf } from "@/lib/spots";
import { CLOSING_TEXT, STOP_TEXTS } from "@/lib/stops";
import manifest from "@/lib/texture-manifest.json";

// Generated placeholders need no credit; the real maps do.
const realMaps = Object.values(manifest).some((m) => !m.placeholder);

/** Lies over the planet on screen: drag it, or use the arrow keys. A slider is what assistive tools expect to turn. */
const Handle = ({ name }: { name: string }) => (
  <div
    className="handle"
    data-turn
    role="slider"
    tabIndex={0}
    aria-label={`Turn ${name}`}
    aria-valuemin={0}
    aria-valuemax={360}
    aria-valuenow={0}
    aria-valuetext="0° round"
  />
);

/** Takes the 3D scene's place where it can't run. Hidden otherwise, and then never downloaded. */
const Still = ({ of, alt }: { of: string; alt: string }) => (
  <picture className="still">
    <source media="(max-aspect-ratio: 1/1)" srcSet={`${BASE}/stills/${of}-tall.webp`} width={900} height={1600} />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`${BASE}/stills/${of}-wide.webp`} width={1600} height={1000} alt={alt} loading="lazy" />
  </picture>
);

export default function Home() {
  return (
    <>
      <a className="skip" href="#opening">Skip to content</a>
      <Experience>
        <header className="masthead">Orrery</header>
        <main id="journey">
          <section id="opening" className="opening" data-stop tabIndex={-1} aria-labelledby="headline">
            <Still of="opening" alt="Earth from space, lit from one side, its thin blue air glowing at the edge." />
            <div className="opening-text panel" data-panel>
              <h1 id="headline">Everything here circles one star.</h1>
              <p>Travel from the Sun to Neptune, one world at a time.</p>
              <a className="begin" href="#sun" data-journey>Begin the journey</a>
            </div>
            <Handle name="Earth" />
          </section>
          {STOP_TEXTS.map(({ id, name, line, text, facts, light, hint, picture }) => (
            <section
              key={id}
              id={id}
              className={`stop at-${id}${facts ? " has-facts" : ""}`}
              data-stop
              tabIndex={-1}
              aria-labelledby={`${id}-name`}
            >
              <Still of={id} alt={picture} />
              <div className="hold" data-hold>
                <Handle name={name} />
                <div className="panel" data-panel>
                  <div className="about">
                    <h2 id={`${id}-name`}>{name}</h2>
                    <p className="lede">{line}</p>
                    {text && <p className="text">{text}</p>}
                  </div>
                  <div className="more">
                    {facts && (
                      <ul className="facts">
                        {facts.map(([figure, meaning]) => (
                          <li key={figure}>
                            <strong>{figure}</strong> <span>{meaning}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="light">{light}</p>
                    {hint && <p className="light hint">{hint}</p>}
                  </div>
                  <ul className="spots" aria-label={`Look closer at ${name}`}>
                    {spotsOf(id).map((spot) => (
                      <li key={spot.id}>
                        <button className="spot" type="button" data-spot={spot.id} aria-expanded={false} aria-controls={`note-${spot.id}`}>
                          <span>{spot.name}</span>
                        </button>
                        <div className="note" id={`note-${spot.id}`} role="group" aria-labelledby={`title-${spot.id}`} tabIndex={-1}>
                          <h3 id={`title-${spot.id}`}>{spot.name}</h3>
                          <p>{spot.text}</p>
                          <button type="button" data-close>Back to {name.replace("The ", "the ")}</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          ))}
          <section id={CLOSING_TEXT.id} className="stop has-facts at-orrery" data-stop tabIndex={-1} aria-labelledby="orrery-name">
            <Still of={CLOSING_TEXT.id} alt="The whole solar system from above: eight planets on their orbits around the Sun." />
            <div className="hold" data-hold>
              <div className="panel" data-panel>
                <h2 id="orrery-name">{CLOSING_TEXT.name}</h2>
                <p className="lede">
                  <span className="if-moving">{CLOSING_TEXT.line}</span>
                  <span className="if-still">{CLOSING_TEXT.lineStill}</span>
                </p>
                <p className="text">{CLOSING_TEXT.text}</p>
                <nav aria-labelledby="back">
                  <p id="back">{CLOSING_TEXT.back}</p>
                  <ul className="back">
                    {STOP_TEXTS.map(({ id, name }) => (
                      <li key={id}>
                        <a href={`#${id}`} data-world={id}>{name}</a>
                      </li>
                    ))}
                  </ul>
                </nav>
                <p className="light">
                  <span className="if-moving">{CLOSING_TEXT.pace}</span> {CLOSING_TEXT.light} Facts from NASA.
                  {realMaps && (
                    <>
                      {" "}Planet maps by <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a>,{" "}
                      <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, resized. Colours are slightly
                      stronger than in life, and some unmapped areas are invented.
                    </>
                  )}
                </p>
              </div>
            </div>
          </section>
        </main>
      </Experience>
    </>
  );
}
