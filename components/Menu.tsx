"use client";
import { useEffect, useRef, useState } from "react";
import { CLOSING_TEXT, STOP_TEXTS } from "@/lib/stops";

const ITEMS = [
  { id: "opening", name: "Start", away: "" },
  ...STOP_TEXTS.map(({ id, name, away }) => ({ id, name, away })),
  { id: CLOSING_TEXT.id, name: CLOSING_TEXT.name, away: "" },
];

/** Every stop on one line, from the Sun outward. The links work like those in the closing view. */
export function Menu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return (
    <nav
      className="menu"
      ref={root}
      aria-label="Planets"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.stopPropagation();
        setOpen(false);
        button.current?.focus();
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !root.current?.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button ref={button} type="button" aria-expanded={open} aria-controls="menu-list" onClick={() => setOpen(!open)}>
        Planets
        <span className="bars" aria-hidden="true" />
      </button>
      <div id="menu-list" className="menu-list" hidden={!open}>
        <p aria-hidden="true">Time for sunlight to arrive</p>
        <ol>
          {ITEMS.map(({ id, name, away }) => (
            <li key={id}>
              <a href={`#${id}`} data-world={id} data-menu={id} onClick={() => setOpen(false)}>
                {name}
                {away && <span>{away}</span>}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
