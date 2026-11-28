import { aboutPage, person } from "../../data/home-content";
import LocalTime from "../../components/ui/local-time";
import PillButton from "../../components/ui/pill-button";

/** The illustration beside the introduction. */
export default function PlayerCard() {
  return (
    <section className="hl-player hl-wrap" aria-labelledby="player-title">
      <div className="hl-player__stage">
        <p className="hl-player__clock">
          <i aria-hidden="true" />
          <LocalTime /> in India
        </p>

        <div className="hl-player__hero">
          <img className="hl-player__avatar" src="/images/avatar.webp" alt={`Illustration of ${person.firstName}`} />
        </div>

        <div className="hl-player__info">
          <h1 className="hl-player__name" id="player-title">{person.firstName} {person.lastName}</h1>
          <p className="hl-player__class">UI/UX designer · Frontend developer</p>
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
