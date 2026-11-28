import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ErrorBoundary from "./error-boundary";
import ErrorState from "../ui/error-state";
import { reloadPage } from "./reload-page";

vi.mock("./reload-page", () => ({ reloadPage: vi.fn() }));

const STALE = "Failed to fetch dynamically imported module: /assets/work-abc123.js";

function Crash({ message }) {
  throw new Error(message);
}

const renderCrash = (message) =>
  render(
    <MemoryRouter>
      <ErrorBoundary>
        <Crash message={message} />
      </ErrorBoundary>
    </MemoryRouter>,
  );

describe("ErrorBoundary", () => {
  beforeEach(() => {
    // React reports caught errors to the console; keep the test output clean.
    vi.spyOn(console, "error").mockImplementation(() => {});
    sessionStorage.clear();
    reloadPage.mockClear();
  });

  it("shows the page normally when nothing breaks", () => {
    render(<ErrorBoundary><p>All good</p></ErrorBoundary>);
    expect(screen.getByText("All good")).toBeInTheDocument();
  });

  it("replaces a crashed page with a way back", () => {
    renderCrash("Cannot read properties of undefined");
    expect(screen.getByRole("heading", { name: /something went wrong/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /reload page/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /go to the home page/i })).toHaveAttribute("href", "/");
  });

  it("reloads an old tab by itself the first time a page file is missing", () => {
    renderCrash(STALE);
    expect(reloadPage).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("asks instead when the reload just happened, so it never loops", () => {
    sessionStorage.setItem("hl-stale-reload", String(Date.now()));
    renderCrash(STALE);
    expect(reloadPage).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: /a newer version is ready/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /reload page/i })).toBeInTheDocument();
  });
});

describe("ErrorState", () => {
  it("draws the emoji in place of the code's zero", () => {
    const { container } = render(<ErrorState code="404" emoji="/e.webp" title="Sorry, there's" accent="nothing here" />);
    const art = container.querySelector(".hl-error__art");
    expect(art.textContent).toBe("44");
    expect(art.querySelector("img")).toHaveAttribute("src", "/e.webp");
  });

  it("uses the first lowercase o for a word", () => {
    const { container } = render(<ErrorState code="Oops" emoji="/e.webp" title="A newer version" accent="is ready" />);
    const art = container.querySelector(".hl-error__art");
    expect(art.textContent).toBe("Ops");
    expect(art.childNodes[1].nodeName).toBe("IMG");
  });
});
