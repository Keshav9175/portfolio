import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { LOGO_STRIPES, LOGO_WORDMARK } from "./loader-logo";
import "./loader.css";

/* The opening loader, built from the CREATIVE logo.
   1. The six stripes spring up in the centre.
   2. DESIGN. MOTION. CODE. roll through the wordmark's slot and land on CREATIVE.
   3. The stripes become full-height panels that sweep over the screen, then peel
      away in reverse to show the page, which has loaded underneath.
   References from wallofportfolios.in: Rebecca Yang and Dhiraj Chouhan (words
   rolling in before the name), M. Pranav (the loader handing off to the site). */

const WORDS = ["Design.", "Motion.", "Code."];
const MAX_WAIT = 5000; // never hold the visitor longer than this for slow assets

/** Resolves when fonts and the page's assets are in, or after MAX_WAIT. */
function pageReady() {
  const loaded = document.readyState === "complete"
    ? Promise.resolve()
    : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  const cap = new Promise((resolve) => setTimeout(resolve, MAX_WAIT));
  return Promise.race([Promise.all([loaded, fonts]), cap]);
}

export default function Loader({ onReveal, onComplete }) {
  const root = useRef(null);

  useEffect(() => {
    const q = gsap.utils.selector(root.current);
    const stripes = q(".kd-loader__stripe");
    const words = q(".kd-loader__word");
    const wordmark = q(".kd-loader__wordmark");
    const panels = q(".kd-loader__panel");
    const stage = q(".kd-loader__stage");
    const lockup = q(".kd-loader__lockup");

    // No scrolling while the loader is up.
    const block = (e) => e.preventDefault();
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    document.documentElement.style.overflow = "hidden";
    const unlock = () => {
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      document.documentElement.style.overflow = "";
    };

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      unlock();
      onComplete?.();
    };

    const ctx = gsap.context(() => {
      // Reduced motion: show the logo, then fade out once the page is ready.
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(words, { autoAlpha: 0 });
        Promise.all([pageReady(), new Promise((r) => setTimeout(r, 500))]).then(() => {
          onReveal?.();
          gsap.to(root.current, { autoAlpha: 0, duration: 0.4, onComplete: finish });
        });
        return;
      }

      gsap.set([...words, wordmark], { yPercent: 125 });
      gsap.set(panels, { xPercent: -102, skewX: -17 });

      const T0 = 0.55; // first word
      const STEP = 0.38; // time each word holds the slot
      const intro = gsap.timeline();

      intro.from(stripes, {
        scaleY: 0,
        y: 6,
        transformOrigin: "50% 100%",
        duration: 0.6,
        ease: "back.out(2.2)",
        stagger: 0.06,
      }, 0.12);

      words.forEach((word, i) => {
        intro.to(word, { yPercent: 0, duration: 0.5, ease: "power4.inOut" }, T0 + i * STEP);
        intro.to(word, { yPercent: -125, duration: 0.5, ease: "power4.inOut" }, T0 + (i + 1) * STEP);
      });
      intro.to(wordmark, { yPercent: 0, duration: 0.55, ease: "power4.inOut" }, T0 + WORDS.length * STEP);

      // The stripes hop in a wave each time a new word lands.
      for (let i = 1; i <= WORDS.length; i++) {
        intro.to(stripes, {
          y: -2.4,
          duration: 0.16,
          ease: "power2.out",
          yoyo: true,
          repeat: 1,
          stagger: 0.03,
        }, T0 + i * STEP + 0.14);
      }

      Promise.all([intro.then(), pageReady()]).then(() => {
        if (finished) return;
        const out = gsap.timeline({ delay: 0.15, onComplete: finish });
        out.to(lockup, { scale: 0.94, duration: 0.7, ease: "power3.in" }, 0);
        out.to(panels, { xPercent: 0, duration: 0.62, ease: "power4.inOut", stagger: 0.05 }, 0.05);
        // Fully covered: swap the white stage for the page underneath.
        out.add(() => {
          gsap.set(stage, { autoAlpha: 0 });
          onReveal?.();
        });
        // Peel away top colour first, starting a touch early so purple never sits flat.
        out.to([...panels].reverse(), { xPercent: 102, duration: 0.6, ease: "power2.inOut", stagger: 0.05, overwrite: "auto" }, "-=0.2");
      });
    }, root);

    return () => {
      ctx.revert();
      unlock();
    };
  }, [onReveal, onComplete]);

  return (
    <div ref={root} className="kd-loader" role="status" aria-label="Loading Keshav Divate's portfolio">
      <div className="kd-loader__stage">
        <div className="kd-loader__lockup" aria-hidden="true">
          <svg className="kd-loader__mark" viewBox="0 0 227 31">
            {LOGO_STRIPES.map((s) => (
              <path key={s.color} className="kd-loader__stripe" d={s.d} fill={s.color} />
            ))}
          </svg>
          <div className="kd-loader__slot">
            {WORDS.map((word) => (
              <span key={word} className="kd-loader__word">{word}</span>
            ))}
            <svg className="kd-loader__wordmark" viewBox="50 0 177 31">
              <path d={LOGO_WORDMARK} fill="#111" />
            </svg>
          </div>
        </div>
      </div>

      <div className="kd-loader__curtain" aria-hidden="true">
        {LOGO_STRIPES.map((s) => (
          <div key={s.color} className="kd-loader__panel" style={{ background: s.color }} />
        ))}
      </div>
    </div>
  );
}
