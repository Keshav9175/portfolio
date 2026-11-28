import { useEffect, useRef } from "react";
import { aboutVideo, aboutVideoPoster } from "../../data/home-content";

/**
 * The About video. It sits inside the page margins as a rounded card and opens
 * out to the full width as it scrolls into view, the way showreels open on many
 * Awwwards sites, and like the edge-to-edge film on Siya Tanwar's portfolio.
 * It loops on its own with no controls. It starts from the beginning only once
 * it has opened out and sits in view, not while it is still sliding in, and
 * goes back to the start after it leaves the screen, so every visit begins at
 * 0:00. With reduced motion it stays still and shows the browser's own
 * controls instead. The clip has no sound.
 */
export default function Showreel() {
  const still = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = useRef(null);
  const video = useRef(null);

  useEffect(() => {
    const el = stage.current;
    const v = video.current;
    if (still) {
      el.style.setProperty("--p", "1");
      return undefined;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const { top, bottom, height } = el.getBoundingClientRect();

      // Opening out: --p goes from 0 as the video enters the screen to 1 once its top is near the top.
      const t = Math.min(1, Math.max(0, (vh - top) / (vh * 0.85)));
      el.style.setProperty("--p", (t * t * (3 - 2 * t)).toFixed(4));

      // The file (preload="none") starts downloading a screen ahead, so it is
      // ready the moment the visitor gets there.
      if (v.preload !== "auto" && top < vh * 2 && bottom > -vh) v.preload = "auto";

      // Play once the visitor has reached the video: at least 85% of it on
      // screen, with its middle no lower than 60% of the way down the screen
      // (on phones the short video is fully visible near the bottom long
      // before then). Pause below 40% on screen, so a small scroll while
      // watching doesn't stop it, and rewind once it is fully off screen.
      const seen = Math.max(0, Math.min(bottom, vh) - Math.max(top, 0)) / height;
      const reached = seen >= 0.85 && top + height / 2 <= vh * 0.6;
      if (reached && v.paused) v.play().catch(() => {});
      else if (seen < 0.4 && !v.paused) v.pause();
      if (seen === 0 && v.paused && v.currentTime > 0) v.currentTime = 0;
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
  }, [still]);

  return (
    <section className="hl-reel" aria-labelledby="reel-title">
      <div className="hl-heading hl-wrap">
        <h2 className="hl-title" id="reel-title">Showreel</h2>
        <p>Forty seconds on<br />how I work.</p>
      </div>

      <figure className="hl-reel__player">
        <div className="hl-reel__stage" ref={stage}>
          <video
            ref={video}
            src={aboutVideo}
            poster={aboutVideoPoster}
            muted
            loop
            playsInline
            preload="none"
            controls={still}
            aria-label="Showreel: coloured ribbons connect ideas to interfaces, with Keshav's app, web and poster work"
          />
        </div>
      </figure>
    </section>
  );
}
