import { Link } from "react-router-dom";

export function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 17 17 7M8.5 7H17v8.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}

/**
 * The "label + round arrow" button pair: a link with `to`, otherwise a button.
 * The default is solid black; variant="ghost" is an outline for a secondary action.
 */
export default function PillButton({ label, to, onClick, variant }) {
  const className = variant === "ghost" ? "hl-pill hl-pill--ghost" : "hl-pill";
  const inner = (
    <>
      <span className="hl-pill__label">{label}</span>
      <span className="hl-pill__arrow"><Arrow /></span>
    </>
  );
  if (to) return <Link className={className} to={to}>{inner}</Link>;
  return <button type="button" className={className} onClick={onClick}>{inner}</button>;
}
