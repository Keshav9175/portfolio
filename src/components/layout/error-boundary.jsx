import { Component } from "react";
import { ERROR_EMOJI } from "../ui/error-emoji";
import ErrorState from "../ui/error-state";
import PillButton from "../ui/pill-button";

// After a new deploy, an open tab can ask for page files that no longer exist.
const STALE_BUILD = /dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk/i;

/**
 * Catches a crash in any page, so visitors see a way back instead of a blank
 * screen. app.jsx gives it a new key on every route change, which clears it.
 */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Page crashed:", error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const reload = () => window.location.reload();
    if (STALE_BUILD.test(String(error?.message))) {
      return (
        <div className="hl-page">
          <ErrorState
            code="Oops"
            emoji={ERROR_EMOJI.offline}
            label="Site updated"
            title="A newer version is ready"
            text="The site changed while this tab was open. Reload to get the latest version."
          >
            <PillButton label="Reload page" onClick={reload} />
          </ErrorState>
        </div>
      );
    }

    return (
      <div className="hl-page">
        <ErrorState
          code="500"
          emoji={ERROR_EMOJI.broken}
          label="Something went wrong"
          title="This page didn't load"
          text="Something broke on my side. Reloading usually fixes it; if not, the home page still works."
        >
          <PillButton label="Reload page" onClick={reload} />
          <PillButton label="Go to the home page" to="/" />
        </ErrorState>
      </div>
    );
  }
}
