import { useClients } from "../../data/use-site-data";
import Achievements from "./achievements";
import MoodBand from "./mood-band";
import PlayerCard from "./player-card";
import Showreel from "./showreel";
import ToolIndex from "./tool-index";

/* The About page as a player profile, in the home page's colours and type.
   The idea of turning a personality into the interface comes from
   mohitsharma.net (Wall of Portfolios, interactive), which presents a runner's
   career as a race. */

function Coop() {
  const clients = useClients();
  return (
    <section className="hl-coop hl-wrap" aria-labelledby="coop-title">
      <div className="hl-heading">
        <h2 className="hl-title" id="coop-title">Co-op</h2>
        <p>Brands I've teamed up with.</p>
      </div>
      <ul className="hl-coop__grid">
        {clients.map((client) => (
          <li key={client.name}>
            <img loading="lazy" decoding="async" src={client.logo} alt={client.name} />
            <span className="hl-coop__name">{client.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AboutStory() {
  return (
    <>
      <MoodBand />
      <PlayerCard />
      <Achievements />
      <ToolIndex />
      <Showreel />
      <Coop />
    </>
  );
}
