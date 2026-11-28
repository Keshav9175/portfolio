import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/* The home hero for phones: the desktop artwork, re-arranged for a tall
   screen. The 3D "UI" letters sit on top, the character large in the middle
   and "UX" below, all cropped from the same image. A liquid blob drifts across
   the VR visor on its own and follows a finger, revealing the glasses version
   underneath, like the desktop hero does with the mouse.

   Crops are fractions of the 2880 × 1388 artwork (see .hl-mhero in pages.css). */

// The visor, where the blob wanders: centre and reach, as fractions of the image.
const VISOR = { x: 0.51, y: 0.43, rx: 0.13, ry: 0.07 };
const HOLD = 2500; // ms a touch keeps the blob before it drifts again

export default function HeroMobile() {
  const face = useRef(null);
  const back = useRef(null);
  const blob = useRef(null);
  const drop1 = useRef(null);
  const drop2 = useRef(null);
  const touch = useRef({ x: 0, y: 0, at: -Infinity });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const img = back.current;
    const lag1 = { x: 0, y: 0 };
    const lag2 = { x: 0, y: 0 };
    let running = false;

    const update = (time) => {
      const w = img.offsetWidth;
      const h = img.offsetHeight;
      if (!w) return;
      const t = time / 1000;
      const touched = performance.now() - touch.current.at < HOLD;
      const x = touched ? touch.current.x : (VISOR.x + Math.sin(t * 0.7) * VISOR.rx) * w;
      const y = touched ? touch.current.y : (VISOR.y + Math.sin(t * 1.3) * VISOR.ry) * h;
      lag1.x += (x - lag1.x) * 0.1;
      lag1.y += (y - lag1.y) * 0.1;
      lag2.x += (x - lag2.x) * 0.07;
      lag2.y += (y - lag2.y) * 0.07;
      const s = w / 700; // sizes below are for a 700px-wide image
      gsap.set(blob.current, { attr: { x: x - 85 * s, y: y - 36 * s, width: 170 * s, height: 72 * s, rx: 30 * s } });
      gsap.set(drop1.current, { attr: { x: lag1.x - 30 * s, y: lag1.y - 18 * s, width: 60 * s, height: 36 * s, rx: 16 * s } });
      gsap.set(drop2.current, { attr: { x: lag2.x - 25 * s, y: lag2.y - 15 * s, width: 50 * s, height: 30 * s, rx: 14 * s } });
    };

    // Only animate while the hero is on screen.
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) gsap.ticker.add(update);
      if (!entry.isIntersecting && running) gsap.ticker.remove(update);
      running = entry.isIntersecting;
    });
    seen.observe(face.current);
    return () => {
      seen.disconnect();
      gsap.ticker.remove(update);
    };
  }, []);

  const follow = (event) => {
    const rect = back.current.getBoundingClientRect();
    touch.current = { x: event.clientX - rect.left, y: event.clientY - rect.top, at: performance.now() };
  };

  return (
    <section className="hl-mhero" aria-labelledby="mhero-title">
      <h1 className="sr-only" id="mhero-title">Keshav Divate, UI/UX designer and frontend developer</h1>
      <span className="hl-mhero__word is-ui" aria-hidden="true" />

      <div className="hl-mhero__face" ref={face} onPointerDown={follow} onPointerMove={follow} aria-hidden="true">
        <img src="/images/hero/front.webp" alt="" fetchPriority="high" />
        <img className="hl-mhero__reveal" ref={back} src="/images/hero/back.webp" alt="" />
        <svg className="hl-mhero__defs" aria-hidden="true">
          <defs>
            <filter id="hl-mhero-ink" x="-60%" y="-60%" width="220%" height="220%">
              <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="1" />
              <feDisplacementMap in="SourceGraphic" scale="70" />
              <feGaussianBlur stdDeviation="3.5" />
              <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
            </filter>
            <mask id="hl-mhero-mask">
              <g filter="url(#hl-mhero-ink)">
                <rect ref={blob} fill="white" />
                <rect ref={drop1} fill="white" />
                <rect ref={drop2} fill="white" />
              </g>
            </mask>
          </defs>
        </svg>
      </div>

      <div className="hl-mhero__foot">
        <span className="hl-mhero__badge" aria-hidden="true">
          <svg viewBox="0 0 300 300">
            <defs>
              <path id="hl-mhero-ring" d="M 150,150 m -120,0 a 120,120 0 1,1 240,0 a 120,120 0 1,1 -240,0" />
            </defs>
            <text fontSize="24" letterSpacing="3" fontWeight="600">
              <textPath href="#hl-mhero-ring">✦ UI ✦ UX ✦ DESIGN ✦ CREATIVE ✦ WEB DEVELOPMENT</textPath>
            </text>
          </svg>
          <img src="/images/avatar.webp" alt="" />
        </span>
        <span className="hl-mhero__word is-ux" aria-hidden="true" />
      </div>
    </section>
  );
}
