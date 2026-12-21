import { aboutPage, person } from "../../data/home-content";
import LocalTime from "../../components/ui/local-time";
import PillButton from "../../components/ui/pill-button";
import { useState } from "react";

// A photo of Keshav. Until this file exists the card shows only the illustration.
const PHOTO = "/images/me.webp";

/** Whole years since the first design role, e.g. "2+". */
const yearsSince = (start) => {
  const from = new Date(start);
  const now = new Date();
  const months = (now.getFullYear() - from.getFullYear()) * 12 + now.getMonth() - from.getMonth();
  return Math.max(1, Math.floor(months / 12));
};

/** The photo beside the introduction; clicking it flips the card to the illustration and back. */
export default function PlayerCard() {
  const [flipped, setFlipped] = useState(false);
  const [hasPhoto, setHasPhoto] = useState(true);
  return (
    <section className="hl-player hl-wrap" aria-labelledby="player-title">
      <div className="hl-player__stage">
        <p className="hl-player__clock">
          <i aria-hidden="true" />
          <LocalTime /> in India
        </p>

        <div className="hl-player__hero">
          {hasPhoto ? (
            <button
              type="button"
              className={`hl-player__flip${flipped ? " is-flipped" : ""}`}
              onClick={() => setFlipped((f) => !f)}
              aria-pressed={flipped}
              aria-label={flipped ? `Show photo of ${person.firstName}` : `Show illustration of ${person.firstName}`}
            >
              <span className="hl-player__card">
                <span className="hl-player__face hl-player__face--photo">
                  <img src={PHOTO} alt="" onError={() => setHasPhoto(false)} />
                </span>
                <span className="hl-player__face hl-player__face--avatar">
                  <img src="/images/avatar.webp" alt="" />
                </span>
              </span>
              <span className="hl-player__hint" aria-hidden="true">{flipped ? "Tap for the real me" : "Tap to flip"}</span>
            </button>
          ) : (
            <img className="hl-player__avatar" src="/images/avatar.webp" alt={`Illustration of ${person.firstName}`} />
          )}
        </div>

        <div className="hl-player__info">
          <h1 className="hl-player__name" id="player-title">{person.firstName} {person.lastName}</h1>
          <p className="hl-player__class">UI/UX designer · Frontend developer</p>
          <div className="hl-player__exp">
            <p className="hl-player__years">
              <b>{yearsSince(aboutPage.careerStart)}+</b>
              <span>years designing<br />and building products</span>
            </p>
            <ol className="hl-player__journey" aria-label="Career so far">
              {aboutPage.journey.map(({ year, role }) => (
                <li key={year}><time>{year}</time>{role}</li>
              ))}
            </ol>
          </div>
          <p className="hl-player__intro">{aboutPage.intro}</p>
          <div className="hl-player__actions">
            <PillButton label="Let's talk" to="/connect" />
            <PillButton label="See my work" to="/project" />
          </div>
        </div>
      </div>
    </section>
  );
}
