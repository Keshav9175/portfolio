import { useEffect, useRef } from "react";
import PillButton from "../../components/ui/pill-button";
import { usePosters } from "../../data/use-site-data";

/** Posters on a tilted ring: large and sharp in front, small and blurred behind. */
export default function PhotoRing() {
  const posters = usePosters().slice(0, 16);
  const ring = useRef(null);
  const items = useRef([]);

  useEffect(() => {
    const el = ring.current;
    const count = posters.length;
    if (!count) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angle = 0;
    let velocity = 0;
    let dragX = null;
    let lastScroll = window.scrollY;
    let last = performance.now();
    let frame = 0;
    let visible = false;

    const place = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const base = Math.max(86, Math.min(200, w * 0.122));
      items.current.slice(0, count).forEach((item, i) => {
        if (!item) return;
        const a = angle + (i / count) * Math.PI * 2;
        const depth = (Math.sin(a) + 1) / 2;
        const x = Math.cos(a) * w * 0.38;
        const y = Math.sin(a) * h * 0.28;
        item.style.width = `${base}px`;
        item.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${0.5 + depth * 0.62})`;
        item.style.filter = depth < 0.5 ? `blur(${(0.5 - depth) * 5}px)` : "none";
        item.style.opacity = String(0.55 + Math.min(depth * 1.4, 1) * 0.45);
        // The heading sits at z-index 50, so back posters pass behind it.
        item.style.zIndex = String(Math.round(depth * 100));
      });
    };

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const scrolled = still ? 0 : window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      angle += (still ? 0 : dt * 0.09 + scrolled * 0.0009) + velocity;
      velocity = dragX === null && !still ? velocity * 0.94 : 0;
      place();
      if (visible) frame = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) {
        last = performance.now();
        lastScroll = window.scrollY;
        frame = requestAnimationFrame(loop);
      }
    });
    observer.observe(el);
    place();
    const resize = new ResizeObserver(place);
    resize.observe(el);

    const down = (e) => { dragX = e.clientX; };
    const move = (e) => {
      if (dragX === null) return;
      const delta = (e.clientX - dragX) * -0.004;
      angle += delta;
      velocity = delta;
      dragX = e.clientX;
      place();
    };
    const up = () => { dragX = null; };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [posters.length]);

  return (
    <section className="hl-ring-section" aria-labelledby="ring-title">
      <div className="hl-ring" ref={ring}>
        {posters.map((src, i) => (
          <img key={src} ref={(node) => { items.current[i] = node; }} src={src} alt="" loading="lazy" draggable={false} />
        ))}
        <div className="hl-ring__copy">
          <h2 id="ring-title"><span>Graphics </span><span>work</span></h2>
          <p>Poster design. Drag to rotate.</p>
          <PillButton label="See projects" to="/project" />
        </div>
      </div>
    </section>
  );
}
