import { ERROR_EMOJI } from "../components/ui/error-emoji";
import ErrorState from "../components/ui/error-state";
import PillButton from "../components/ui/pill-button";

/** Shown for any address the site doesn't have. */
export default function NotFound() {
  return (
    <div className="hl-page">
      <ErrorState
        code="404"
        emoji={ERROR_EMOJI.lost}
        label="Page not found"
        title="This page doesn't exist"
        text="The link may be old, or the address may have a typo."
      >
        <PillButton label="Go to the home page" to="/" />
        <PillButton label="See my work" to="/project" />
      </ErrorState>
    </div>
  );
}
