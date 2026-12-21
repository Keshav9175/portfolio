import { useRef } from "react";
import { gsap } from "gsap";
import PillButton from "../../components/ui/pill-button";
import ToolRing from "./tool-ring";

/* The home hero for phones, made for a tall screen rather than cut from the
   desktop artwork: the name, one line on what Keshav does, a purple card with
   the avatar inside a slowly turning ring of tool names and icons, and the two next steps.
   The card stretches to fill what is left of the screen. Tapping the avatar
   gives it a small bounce. */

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
          <ToolRing id="hl-mhero-ring" radius={128} fontSize={21} letterSpacing={2} iconSize={24} gap={10} className="hl-mhero__ring" />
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
