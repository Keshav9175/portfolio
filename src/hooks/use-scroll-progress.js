import { useEffect, useRef } from "react";

/**
 * Calls `onProgress` with a value from 0 to 1 while a tall section with a pinned
 * child scrolls past. `onProgress` must be stable between renders.
 */
export default function useScrollProgress(onProgress) {
  const section = useRef(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = section.current;
      const travel = el.offsetHeight - window.innerHeight;
      const progress = travel > 0 ? Math.max(0, Math.min(1, -el.getBoundingClientRect().top / travel)) : 0;
      onProgress(progress, el);
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [onProgress]);

  return section;
}
