import { useEffect, useMemo, useRef, useState } from "react";
import { Badge, Flap, Pocket, WaxSeal } from "./envelope";
import PillButton from "../../components/ui/pill-button";
import { useTestimonials } from "../../data/use-site-data";

// Natural paper stocks, each with its own sealing wax.
const LOOKS = [
  { paper: "#e9dfc9", ink: "#2b2419", wax: "#a32a1c" },
  { paper: "#c3a074", ink: "#2d1f0f", wax: "#23201d" },
  { paper: "#2b2a2e", ink: "#ece6da", wax: "#b4872f" },
  { paper: "#ccd3d6", ink: "#1c2830", wax: "#1f3f8f" },
];
const toLetters = (testimonials) => testimonials.map((item, i) => ({
  ...item,
  ...LOOKS[i % LOOKS.length],
  initials: item.name.split(" ").map((part) => part.charAt(0)).join("").slice(0, 3),
}));

/**
 * Each review is a sealed letter. Opening one lifts the flap, then shows the
 * letter full size. Idea based on the testimonials on sagarikasv.vercel.app.
 */
export default function Testimonials() {
  const testimonials = useTestimonials();
  const letters = useMemo(() => toLetters(testimonials), [testimonials]);
  const COUNT = letters.length;
  const [opening, setOpening] = useState(null);
  const [reading, setReading] = useState(null);
  const [read, setRead] = useState(() => new Set());
  const dialog = useRef(null);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (reading !== null && !dialog.current.open) dialog.current.showModal();
  }, [reading]);

  const show = (i) => {
    setReading(i);
    setRead((current) => new Set(current).add(i));
  };

  const openEnvelope = (i) => {
    window.clearTimeout(timer.current);
    setOpening(i);
    // Give the flap and letter time to move before the full letter appears.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(() => show(i), still ? 0 : 750);
  };

  const closed = () => {
    setReading(null);
    setOpening(null);
  };

  const letter = reading === null ? null : letters[reading];

  return (
    <section className="hl-mail hl-wrap" aria-labelledby="mail-title">
      <div className="hl-heading">
        <h2 className="hl-title" id="mail-title">Kind words</h2>
        <div className="hl-heading__side">
          <p>Letters from people I've worked with. Open one.</p>
          <PillButton label="Get in touch" to="/connect" />
        </div>
      </div>

      <ul className="hl-envelopes">
        {letters.map((item, i) => (
          <li key={`${item.name}-${i}`}>
            <button
              type="button"
              className={`hl-envelope${opening === i ? " hl-envelope--open" : ""}`}
              style={{ "--paper": item.paper, "--ink": item.ink }}
              onClick={() => openEnvelope(i)}
              aria-label={`Open the letter from ${item.name}`}
            >
              <span className="hl-envelope__back" />
              <span className="hl-envelope__letter">
                <span>“{item.text}”</span>
              </span>
              <Pocket />
              <Flap />
              <WaxSeal initials={item.initials} color={item.wax} id={`wax-${i}`} />
              <Badge id={`badge-${i}`} />
              <span className="hl-envelope__from">
                <small>From</small>
                <strong>{item.name}</strong>
                {item.role}
              </span>
            </button>
            <p className="hl-envelopes__hint">{read.has(i) ? "Read again" : "Open the letter"}</p>
          </li>
        ))}
      </ul>

      {letter && (
        <dialog
          className="hl-letter"
          ref={dialog}
          onClose={closed}
          onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}
        >
          <figure key={letter.name}>
            <Badge id="badge-letter" />
            <p className="hl-letter__hello">About working with Keshav,</p>
            <blockquote>“{letter.text}”</blockquote>
            <figcaption>
              <strong>{letter.name}</strong>
              <span>{letter.role}</span>
            </figcaption>
          </figure>
          <div className="hl-letter__actions">
            <button type="button" onClick={() => show((reading - 1 + COUNT) % COUNT)} aria-label="Previous letter">←</button>
            <button type="button" onClick={() => dialog.current.close()}>Close</button>
            <button type="button" onClick={() => show((reading + 1) % COUNT)} aria-label="Next letter">→</button>
          </div>
        </dialog>
      )}
    </section>
  );
}
