import { useEffect, useRef } from "react";
import { aboutVideo, aboutVideoPoster } from "../../data/home-content";

/**
 * The About video. It sits inside the page margins as a rounded card and opens
 * out to the full width as it scrolls into view, the way showreels open on many
 * Awwwards sites, and like the edge-to-edge film on Siya Tanwar's portfolio.
 * It loops on its own with no controls, playing while on screen and resting
 * when scrolled away; it only downloads once it first comes into view. With
 * reduced motion it stays still and shows the browser's own controls instead.
 * The clip has no sound.
 */
export default function Showreel() {
  const still = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = useRef(null);
  const video = useRef(null);

  // Opening out: --p goes from 0 as the video enters the screen to 1 once its top is near the top.
  useEffect(() => {
    const el = stage.current;
    if (still) {
      el.style.setProperty("--p", "1");
      return undefined;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const t = Math.min(1, Math.max(0, (vh - el.getBoundingClientRect().top) / (vh * 0.85)));
      el.style.setProperty("--p", (t * t * (3 - 2 * t)).toFixed(4));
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

  // Play while mostly on screen, pause when scrolled away. The file only starts
  // downloading the first time it comes into view (preload="none", no autoplay).
  useEffect(() => {
    if (still) return undefined;
    const v = video.current;
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.45 });
    watch.observe(stage.current);
    return () => watch.disconnect();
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
