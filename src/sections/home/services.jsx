import { useEffect, useRef, useState } from "react";
import { services } from "../../data/home-content";
import PillButton from "../../components/ui/pill-button";
import ServiceMedia from "./service-media";
import { usePosters, useProjects } from "../../data/use-site-data";

/**
 * A split screen: the list of services stays in place while one large card for
 * each service scrolls past.
 */
export default function Services() {
  const [active, setActive] = useState(0);
  const cards = useRef([]);
  const posters = usePosters();
  const projects = useProjects();

  // The card crossing the middle of the screen is the active one.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.index));
        });
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    cards.current.forEach((card) => card && observer.observe(card));
    return () => observer.disconnect();
  }, []);

  const goTo = (i) => cards.current[i].scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <section className="hl-do hl-wrap" aria-labelledby="services-title">
      <div className="hl-do__side">
        <h2 className="hl-do__title" id="services-title">What I do</h2>
        <ol>
          {services.map((service, i) => (
            <li className={active === i ? "hl-do__item hl-do__item--active" : "hl-do__item"} key={service.name}>
              <button type="button" aria-current={active === i} onClick={() => goTo(i)}>
                <i style={{ background: service.color }} />
                {service.name}
              </button>
              <div className="hl-do__detail">
                <p>{service.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <PillButton label="Start a project" to="/connect" />
      </div>

      <div className="hl-do__cards">
        {services.map((service, i) => (
          <article
            className={`hl-do__card${active === i ? " hl-do__card--active" : ""}`}
            style={{ background: service.color, color: service.ink }}
            ref={(node) => { cards.current[i] = node; }}
            data-index={i}
            aria-label={service.name}
            key={service.name}
          >
            {/* On phones the list beside the cards is hidden, so each card names itself. */}
            <header className="hl-do__cardhead">
              <h3>{service.name}</h3>
              <p>{service.text}</p>
            </header>
            <ServiceMedia media={service.media} projects={projects} posters={posters} />
            <ul>
              {service.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
