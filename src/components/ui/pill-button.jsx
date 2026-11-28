import { Link } from "react-router-dom";

export function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 17 17 7M8.5 7H17v8.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}

/** The black "label + round arrow" button pair. */
export default function PillButton({ label, to }) {
  return (
    <Link className="hl-pill" to={to}>
      <span className="hl-pill__label">{label}</span>
      <span className="hl-pill__arrow"><Arrow /></span>
    </Link>
  );
}
