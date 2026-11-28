import { useSyncExternalStore } from "react";

/** Whether a CSS media query matches right now, updating when it changes. */
export function useMedia(query) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Phones, and tablets held upright: screens taller than they are wide get the mobile layouts. */
export const PHONE = "(max-width: 767px), (max-aspect-ratio: 3/4)";
