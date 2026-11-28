import { useEffect, useRef } from "react";
import { person } from "../../data/home-content";

const REST_TOP = 170;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

/** An ID card hanging on a lanyard. It can be pulled and thrown, then swings back. */
export default function IdBadge() {
  const area = useRef(null);
  const card = useRef(null);
  const strap = useRef(null);

  useEffect(() => {
    const el = area.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Offset of the top of the card from where it hangs at rest.
    let x = still ? 0 : 190;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let drag = null;
    let frame = 0;

    const draw = () => {
      const anchor = el.clientWidth / 2;
      const angle = clamp(-Math.atan2(x, REST_TOP + y + 220), -0.8, 0.8);
      card.current.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad)`;
      const endX = anchor + x;
      const endY = REST_TOP + y + 6;
      strap.current.setAttribute("d", `M ${anchor - 34} -10 Q ${anchor + x * 0.3 - 8} ${endY * 0.6} ${endX} ${endY} Q ${anchor + x * 0.3 + 8} ${endY * 0.6} ${anchor + 34} -10`);
    };

    const loop = () => {
      if (!drag) {
        // A loose spring sideways and a stiffer one up and down.
        vx = (vx - x * 0.012) * 0.975;
        vy = (vy - y * 0.06) * 0.88;
        x += vx;
        y += vy;
      }
      draw();
      frame = requestAnimationFrame(loop);
    };

    const down = (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      card.current.setPointerCapture(event.pointerId);
      drag = { px: event.clientX - x, py: event.clientY - y };
    };
    const move = (event) => {
      if (!drag) return;
      const half = el.clientWidth / 2;
      const nextX = clamp(event.clientX - drag.px, -half, half);
      const nextY = clamp(event.clientY - drag.py, -100, 220);
      vx = nextX - x;
      vy = nextY - y;
      x = nextX;
      y = nextY;
    };
    const up = () => { drag = null; };

    const node = card.current;
    node.addEventListener("pointerdown", down);
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerup", up);
    node.addEventListener("pointercancel", up);
    draw();

    // The card starts swinging when the desk scrolls into view.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    }, { threshold: 0.4 });
    observer.observe(el);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      node.removeEventListener("pointerdown", down);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", up);
      node.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div className="hl-badge" ref={area}>
      <svg aria-hidden="true"><path ref={strap} /></svg>
      <div className="hl-badge__card" ref={card} style={{ top: REST_TOP }}>
        <span className="hl-badge__clip" />
        <img loading="lazy" decoding="async" src="/images/avtar img.png" alt={`Illustration of ${person.firstName}`} draggable={false} />
        <p className="hl-badge__name">{person.firstName}<br />{person.lastName}</p>
        <p className="hl-badge__role">UI/UX Designer</p>
        <span className="hl-badge__bars" aria-hidden="true" />
      </div>
    </div>
  );
}
