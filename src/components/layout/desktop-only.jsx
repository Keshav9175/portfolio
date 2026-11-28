import { useSyncExternalStore } from "react";

// Tailwind's lg breakpoint, where the site switches from the notice to the site.
const DESKTOP = "(min-width: 64rem)";

const subscribe = (onChange) => {
  const query = window.matchMedia(DESKTOP);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const isDesktop = () => window.matchMedia(DESKTOP).matches;

/**
 * Shows the site on wide screens and a short notice on narrow ones. Only one
 * of them is rendered, so phones don't download the hidden site's images,
 * data and scripts.
 */
export default function DesktopOnly({ children }) {
  const desktop = useSyncExternalStore(subscribe, isDesktop, () => true);
  if (desktop) return children;

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black text-white px-6">
      <div className="text-center max-w-md">
        <h1 className="text-3xl font-extrabold italic uppercase mb-4">Desktop Only Experience</h1>
        <p className="text-lg opacity-80">
          Please open this website on a desktop or laptop for the best experience.
        </p>
      </div>
    </div>
  );
}
