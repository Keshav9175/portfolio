import { useRef } from "react";
import { gsap } from "gsap";
import PillButton from "../../components/ui/pill-button";

/* The home hero for phones, made for a tall screen rather than cut from the
   desktop artwork: the name, one line on what Keshav does, a purple card with
   the avatar inside a slowly turning ring of words, and the two next steps.
   The card stretches to fill what is left of the screen. Tapping the avatar
   gives it a small bounce. */

const RING = "UI/UX DESIGN ✦ FRONTEND DEVELOPMENT ✦ CREATIVE ✦ ";

export default function HeroMobile() {
  const face = useRef(null);

  const bounce = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      face.current,
      { scale: 0.84, rotate: -12 },
      { scale: 1, rotate: 0, duration: 1.1, ease: "elastic.out(1, 0.35)", overwrite: true },
    );
  };

  return (
    <section className="hl-mhero" aria-labelledby="mhero-title">
      <h1 className="hl-mhero__name" id="mhero-title">
        <span>Keshav</span>
        <span>Divate</span>
      </h1>
      <p className="hl-mhero__role">UI/UX designer and frontend developer, based in Pune.</p>

      <div className="hl-mhero__card">
        <div className="hl-mhero__stage" aria-hidden="true">
          <svg className="hl-mhero__ring" viewBox="0 0 300 300">
            <defs>
              <path id="hl-mhero-ring" d="M 150,150 m -128,0 a 128,128 0 1,1 256,0 a 128,128 0 1,1 -256,0" />
            </defs>
            <text fontSize="19" fontWeight="600" textLength="796" lengthAdjust="spacing">
              <textPath href="#hl-mhero-ring">{RING}</textPath>
            </text>
          </svg>
          {/* The float and the tap bounce sit on separate elements so they never fight. */}
          <span className="hl-mhero__float">
            <img ref={face} className="hl-mhero__face" src="/images/avatar.webp" alt="" fetchPriority="high" onPointerDown={bounce} />
          </span>
        </div>
      </div>

      <div className="hl-mhero__cta">
        <PillButton label="See my work" to="/project" />
        <PillButton label="Let's talk" to="/connect" variant="ghost" />
      </div>
    </section>
  );
}
