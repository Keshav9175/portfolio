import { Component } from "react";
import { ERROR_EMOJI } from "../ui/error-emoji";
import ErrorState from "../ui/error-state";
import PillButton from "../ui/pill-button";
import { reloadPage } from "./reload-page";

// After a new deploy, an open tab can ask for page files that no longer exist.
const STALE_BUILD = /dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk/i;

// The tab reloads by itself once. If the fresh copy fails again within this
// window, the "newer version" screen shows instead, so it can never loop.
const RELOAD_KEY = "hl-stale-reload";
const RELOAD_GAP = 30000;

function canAutoReload() {
  try {
    return Date.now() - Number(sessionStorage.getItem(RELOAD_KEY) || 0) > RELOAD_GAP;
  } catch {
    return false; // storage blocked: no way to stop a loop, so ask instead
  }
}

/**
 * Catches a crash in any page, so visitors see a way back instead of a blank
 * screen. app.jsx gives it a new key on every route change, which clears it.
 */
export default class ErrorBoundary extends Component {
  state = { error: null, autoReload: false };

  static getDerivedStateFromError(error) {
    const stale = STALE_BUILD.test(String(error?.message));
    return { error, autoReload: stale && canAutoReload() };
  }

  componentDidCatch(error, info) {
    if (this.state.autoReload) {
      try {
        sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
      } catch {
        // canAutoReload already said no if storage is blocked
      }
      reloadPage();
      return;
    }
    console.error("Page crashed:", error, info.componentStack);
  }

  render() {
    const { error, autoReload } = this.state;
    if (!error) return this.props.children;
    if (autoReload) return null; // reloading

    const reload = () => reloadPage();
    if (STALE_BUILD.test(String(error?.message))) {
      return (
        <div className="hl-page">
          <ErrorState
            code="Oops"
            emoji={ERROR_EMOJI.offline}
            title="A newer version"
            accent="is ready"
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
          title="Something"
          accent="went wrong"
          text="Something broke on my side. Reloading usually fixes it; if not, the home page still works."
        >
          <PillButton label="Reload page" onClick={reload} />
          <PillButton label="Go to the home page" to="/" variant="ghost" />
        </ErrorState>
      </div>
    );
  }
}
