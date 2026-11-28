import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { emotes } from "../../data/home-content";

/** How far the pointer moves before the next emoji appears, in pixels. */
const THRESHOLD = 80;

const pointer = (event, rect) => {
  const point = event.touches?.[0] ?? event;
  return { x: point.clientX - rect.left, y: point.clientY - rect.top };
};

/**
 * The emoji trail from the original About hero: each emoji appears at full
 * size where the pointer just was, glides to where it is now, then shrinks
 * away. The newest one always sits on top.
 */
function useEmojiTrail(area, trail, count) {
  useEffect(() => {
    const el = area.current;
    if (!el || !count || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const nodes = trail.current;
    let mouse = null;
    let last = { x: 0, y: 0 };
    let cache = { x: 0, y: 0 };
    let index = -1;
    let layer = 1;
    let active = 0;
    let frame = 0;

    const show = () => {
      index = (index + 1) % count;
      const img = nodes[index];
      if (!img) return;
      const w = img.offsetWidth / 2;
      const h = img.offsetHeight / 2;
      gsap.killTweensOf(img);
      gsap.timeline({
        onStart: () => { active += 1; },
        onComplete: () => { active -= 1; if (!active) layer = 1; },
      })
        .fromTo(img,
          { opacity: 1, scale: 1, zIndex: ++layer, x: cache.x - w, y: cache.y - h },
          { duration: 0.4, ease: "power1", x: mouse.x - w, y: mouse.y - h }, 0)
        .to(img, { duration: 0.4, ease: "power3", opacity: 0, scale: 0.2 }, 0.4);
    };

    const render = () => {
      cache = { x: gsap.utils.interpolate(cache.x, mouse.x, 0.1), y: gsap.utils.interpolate(cache.y, mouse.y, 0.1) };
      if (Math.hypot(mouse.x - last.x, mouse.y - last.y) > THRESHOLD) {
        show();
        last = { ...mouse };
      }
      frame = requestAnimationFrame(render);
    };

    const move = (event) => {
      const first = !mouse;
      mouse = pointer(event, el.getBoundingClientRect());
      if (first) {
        cache = { ...mouse };
        frame = requestAnimationFrame(render);
      }
    };

    el.addEventListener("mousemove", move);
    el.addEventListener("touchmove", move, { passive: true });
    return () => {
      el.removeEventListener("mousemove", move);
      el.removeEventListener("touchmove", move);
      cancelAnimationFrame(frame);
      nodes.forEach((img) => img && gsap.killTweensOf(img));
    };
  }, [area, trail, count]);
}

/** The opening of the About page: one statement, with the emoji trail over it. */
export default function MoodBand() {
  const area = useRef(null);
  const trail = useRef([]);
  useEmojiTrail(area, trail, emotes.length);

  return (
    <section className="hl-mood hl-wrap" aria-label="About me" ref={area}>
      <p className="hl-label hl-mood__label">About me</p>
      <p className="hl-mood__title">
        <span>Serious about design,</span>
        <span>never too serious.</span>
      </p>
      <p className="hl-mood__hint" aria-hidden="true">
        <span className="hl-mood__hint--mouse">Move your mouse around</span>
        <span className="hl-mood__hint--touch">Swipe around</span>
      </p>
      <div className="hl-mood__trail" aria-hidden="true">
        {emotes.map((url, i) => (
          <span className="hl-mood__emoji" ref={(node) => { trail.current[i] = node; }} key={url}>
            <span style={{ backgroundImage: `url(${url})` }} />
          </span>
        ))}
      </div>
    </section>
  );
}
