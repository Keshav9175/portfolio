/**
 * The front of a paper envelope, drawn in layers so the letter can slide out
 * from between the back and the folds.
 */

/** A hand-pressed wax seal: the outline is deliberately uneven. */
const WAX = "M50 3C60 2 66 9 75 11S92 18 91 29s8 17 6 27-11 13-13 23-12 17-23 15-18 5-28 0-9-13-17-19S2 66 5 55 3 38 10 30s6-18 17-21S40 4 50 3Z";

export function Pocket() {
  return (
    <svg className="hl-envelope__front" viewBox="0 0 400 284" preserveAspectRatio="none" aria-hidden="true">
      <path className="hl-fold hl-fold--left" d="M0 0 214 150 0 284Z" />
      <path className="hl-fold hl-fold--right" d="M400 0 186 150 400 284Z" />
      <path className="hl-fold hl-fold--bottom" d="M0 284 180 142Q200 128 220 142L400 284Z" />
    </svg>
  );
}

export function Flap() {
  return (
    <svg className="hl-envelope__flap" viewBox="0 0 400 176" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 0H400L222 160Q200 178 178 160Z" />
    </svg>
  );
}

export function WaxSeal({ initials, color, id }) {
  return (
    <svg className="hl-envelope__seal" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity=".38" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".38" />
        </radialGradient>
      </defs>
      <path d={WAX} fill={color} />
      <path d={WAX} fill={`url(#${id})`} />
      {/* The pressed centre: a dark edge above and a light edge below. */}
      <circle cx="50" cy="50" r="29" fill="#00000014" stroke="#00000047" strokeWidth="2.5" />
      <circle cx="50" cy="51.8" r="29" fill="none" stroke="#ffffff40" strokeWidth="1.4" />
      <text x="50" y="59.6" className="hl-wax__light">{initials}</text>
      <text x="50" y="58" className="hl-wax__dark">{initials}</text>
    </svg>
  );
}

/** The rotating avatar badge from the hero, in a smaller size. */
export function Badge({ id }) {
  return (
    <span className="hl-seal-badge" aria-hidden="true">
      <svg viewBox="0 0 300 300">
        <defs>
          <path id={id} d="M150 150m-120 0a120 120 0 1 1 240 0a120 120 0 1 1 -240 0" />
        </defs>
        {/* textLength fits the words exactly once around the circle. */}
        <text>
          <textPath href={`#${id}`} textLength="748" lengthAdjust="spacingAndGlyphs">
            ✦ UI ✦ UX ✦ DESIGN ✦ CREATIVE ✦ WEB DEVELOPMENT
          </textPath>
        </text>
      </svg>
      <img loading="lazy" decoding="async" src="/images/avatar.webp" alt="" />
    </span>
  );
}
