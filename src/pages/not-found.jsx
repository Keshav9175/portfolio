import PillButton from "../components/home-layout/pill-button";

/** Shown for any address the site doesn't have. */
export default function NotFound() {
  return (
    <div className="hl-page">
      <section className="hl-missing hl-wrap" aria-labelledby="missing-title">
        <p className="hl-label">Page not found</p>
        <h1 id="missing-title">This page doesn't exist</h1>
        <p>The link may be old, or the address may have a typo.</p>
        <div className="hl-missing__actions">
          <PillButton label="Go to the home page" to="/" />
          <PillButton label="See my work" to="/project" />
        </div>
      </section>
    </div>
  );
}
