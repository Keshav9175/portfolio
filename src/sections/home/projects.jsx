import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Arrow } from "../../components/ui/pill-button";
import { useProjects } from "../../data/use-site-data";

const THEMES = [
  { bg: "#0a37ff", ink: "#ffffff" },
  { bg: "#ff4820", ink: "#ffffff" },
  { bg: "#c8f542", ink: "#111111" },
  { bg: "#7a25f9", ink: "#ffffff" },
];

const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const ease = (t) => t * t * (3 - 2 * t);

/** Tilts the project image towards the pointer. */
function tilt(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  event.currentTarget.style.setProperty("--rx", `${-y * 16}deg`);
  event.currentTarget.style.setProperty("--ry", `${x * 22}deg`);
  event.currentTarget.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
  event.currentTarget.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
}

function untilt(event) {
  event.currentTarget.style.setProperty("--rx", "0deg");
  event.currentTarget.style.setProperty("--ry", "0deg");
}

/**
 * Full-screen project slides. The section stays pinned while scrolling and each
 * project wipes up over the one before it.
 */
export default function Projects() {
  const projects = useProjects().slice(0, 4);
  const count = projects.length;
  const section = useRef(null);
  const slides = useRef([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!count) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const el = section.current;
      const travel = el.offsetHeight - window.innerHeight;
      const progress = travel > 0 ? clamp(-el.getBoundingClientRect().top / travel) : 0;
      const position = progress * (count - 1);
      let current = 0;
      slides.current.slice(0, count).forEach((slide, i) => {
        if (!slide) return;
        // How far this slide has covered the previous one, from 0 to 1.
        const cover = i === 0 ? 1 : ease(clamp((position - (i - 1) - 0.15) / 0.7));
        const covered = i < count - 1 ? ease(clamp((position - i - 0.15) / 0.7)) : 0;
        if (cover > 0.5) current = i;
        slide.style.clipPath = `inset(${(1 - cover) * 100}% 0 0 0 round ${(1 - cover) * 80}px)`;
        slide.style.setProperty("--enter", String(1 - cover));
        slide.style.setProperty("--leave", String(covered));
        slide.style.setProperty("--drift", String(position - i));
        slide.inert = cover < 0.5 || covered > 0.5;
      });
      setActive(current);
    };

    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [count]);

  const goTo = (i) => {
    const el = section.current;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (travel * i) / Math.max(1, count - 1), behavior: "smooth" });
  };

  const activeInk = THEMES[active % THEMES.length].ink;

  return (
    <section className="hl-work" ref={section} style={{ height: `${Math.max(1, count) * 100}vh` }} aria-labelledby="work-title">
      <div className="hl-work__stage">
        {projects.map((project, i) => {
          const theme = THEMES[i % THEMES.length];
          return (
            <article
              className="hl-slide"
              ref={(node) => { slides.current[i] = node; }}
              style={{ background: theme.bg, color: theme.ink, zIndex: i + 1 }}
              key={project.id}
            >
              <p className="hl-slide__giant" aria-hidden="true">
                <span>{project.title} ✦ {project.title} ✦ {project.title}</span>
              </p>
              <Link
                className="hl-slide__frame"
                to={`/single-project/${project.id}`}
                onPointerMove={tilt}
                onPointerLeave={untilt}
                aria-label={`Open ${project.title}`}
              >
                <span className="hl-slide__card">
                  <img loading="lazy" decoding="async" src={project.thumbnail} alt="" />
                </span>
              </Link>
              <div className="hl-slide__info hl-wrap">
                <div>
                  <p className="hl-slide__tag">{project.tag || "Project"}</p>
                  <h3>{project.title}</h3>
                  <p>{project.shortDesc}</p>
                </div>
                <Link className="hl-slide__open" to={`/single-project/${project.id}`}>
                  <span>Open case study</span>
                  <i><Arrow /></i>
                </Link>
              </div>
            </article>
          );
        })}

        <div className="hl-work__hud hl-wrap" style={{ color: activeInk }}>
          <h2 id="work-title">Selected work</h2>
          <ol>
            {projects.map((project, i) => (
              <li key={project.id}>
                <button type="button" onClick={() => goTo(i)} aria-current={i === active} aria-label={`Show ${project.title}`}>
                  {String(i + 1).padStart(2, "0")}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
