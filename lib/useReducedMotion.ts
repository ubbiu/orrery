import { useSyncExternalStore } from "react";

const KEY = "orrery-motion";
const QUERY = "(prefers-reduced-motion: reduce)";
const listeners = new Set<() => void>();
let choice: string | null | undefined;

function read() {
  if (choice === undefined) {
    try {
      choice = localStorage.getItem(KEY);
    } catch {
      choice = null;
    }
  }
  return choice ? choice === "reduced" : window.matchMedia(QUERY).matches;
}

function subscribe(fn: () => void) {
  const mq = window.matchMedia(QUERY);
  listeners.add(fn);
  mq.addEventListener("change", fn);
  return () => {
    listeners.delete(fn);
    mq.removeEventListener("change", fn);
  };
}

export function setReducedMotion(on: boolean) {
  choice = on ? "reduced" : "full";
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // Private browsing: the choice lasts for this visit only.
  }
  listeners.forEach((fn) => fn());
}

/** The visitor's choice on the page wins; otherwise the system setting applies. */
export const useReducedMotion = () => useSyncExternalStore(subscribe, read, () => false);
