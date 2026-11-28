import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { Arrow } from "../../components/ui/pill-button";
import { useProjects } from "../../data/use-site-data";

/* The Work page as a project index, in the spirit of the list-and-preview work
   pages on Awwwards portfolios: filter by type, switch between a list and a
   grid, and in the list a preview of each project follows the pointer. */

const ALL = "All";
const LIST = "list";
const GRID = "grid";

const typeOf = (project) => {
  const tag = project.tag?.trim().toLowerCase();
  return tag ? tag[0].toUpperCase() + tag.slice(1) : "Project";
};

const stackOf = (project) =>
  (Array.isArray(project.techStack) ? project.techStack : [])
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 3)
    .join(", ");

/** Moves the preview after the pointer with a little lag, leaning into the movement. */
function usePreviewFollow(area, preview) {
  const place = useRef(null);

  useEffect(() => {
    const box = area.current;
    const card = preview.current;
    if (!box || !card) return undefined;

    gsap.set(card, { xPercent: -50, yPercent: -50 });
    const toX = gsap.quickTo(card, "x", { duration: 0.65, ease: "power3" });
    const toY = gsap.quickTo(card, "y", { duration: 0.65, ease: "power3" });
    let target = 0;

    place.current = (x, y, snap = false) => {
      target = x;
      if (snap) {
        toX(x, x);
        toY(y, y);
      } else {
        toX(x);
        toY(y);
      }
    };

    // The further the preview trails behind, the more it leans.
    const lean = () => {
      gsap.set(card, { rotation: gsap.utils.clamp(-14, 14, (target - gsap.getProperty(card, "x")) * 0.05) });
    };
    gsap.ticker.add(lean);
    return () => {
      gsap.ticker.remove(lean);
      gsap.killTweensOf(card);
      place.current = null;
    };
  }, [area, preview]);

  return place;
}

function ListView({ projects }) {
  const area = useRef(null);
  const preview = useRef(null);
  const [hover, setHover] = useState(null);
  // The full-size covers load only once someone first points at a row.
  const [armed, setArmed] = useState(false);
  const place = usePreviewFollow(area, preview);

  const point = (event) => {
    const rect = area.current.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  };

  const enter = (event, i) => {
    if (event.pointerType !== "mouse") return;
    const [x, y] = point(event);
    place.current?.(x, y, hover === null);
    setHover(i);
    setArmed(true);
  };

  // For keyboard users the preview sits beside the focused row.
  const focus = (event, i) => {
    const box = area.current.getBoundingClientRect();
    const row = event.currentTarget.getBoundingClientRect();
    place.current?.(box.width * 0.62, row.top - box.top + row.height / 2, hover === null);
    setHover(i);
    setArmed(true);
  };

  return (
    <div
      className="hl-idx__body"
      ref={area}
      onPointerMove={(event) => event.pointerType === "mouse" && place.current?.(...point(event))}
      onPointerLeave={() => setHover(null)}
    >
      <div className="hl-idx__head" aria-hidden="true">
        <span>Project</span>
        <span>Type</span>
        <span>Built with</span>
        <span />
      </div>

      <ol className="hl-idx__list">
        {projects.map((project, i) => (
          <li style={{ "--i": i }} key={project.id}>
            <Link
              className="hl-row"
              to={`/single-project/${project.id}`}
              onPointerEnter={(event) => enter(event, i)}
              onFocus={(event) => focus(event, i)}
              onBlur={() => setHover(null)}
            >
              <img className="hl-row__thumb" src={project.thumbnail} alt="" loading="lazy" />
              <span className="hl-row__title">{project.title}</span>
              <span className="hl-row__type">{typeOf(project)}</span>
              <span className="hl-row__stack">{stackOf(project)}</span>
              <span className="hl-row__arrow" aria-hidden="true"><Arrow /></span>
            </Link>
          </li>
        ))}
      </ol>

      <div className={`hl-idx__preview${hover !== null ? " is-on" : ""}`} ref={preview} aria-hidden="true">
        <div className="hl-idx__frame" style={{ "--i": hover ?? 0 }}>
          {armed && projects.map((project) => <img src={project.thumbnail} alt="" key={project.id} />)}
        </div>
        <span className="hl-idx__view">View</span>
      </div>
    </div>
  );
}

function GridView({ projects }) {
  return (
    <ul className="hl-idx__grid">
      {projects.map((project, i) => (
        <li style={{ "--i": i }} key={project.id}>
          <Link className="hl-tile" to={`/single-project/${project.id}`}>
            <span className="hl-tile__media">
              <img src={project.thumbnail} alt="" loading="lazy" />
              <span className="hl-tile__view" aria-hidden="true">View case study</span>
            </span>
            <span className="hl-tile__meta">
              <span className="hl-tile__title">{project.title}</span>
              <span className="hl-tile__type">{typeOf(project)}</span>
            </span>
            {project.shortDesc && <span className="hl-tile__desc">{project.shortDesc.trim()}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function WorkIndex() {
  const loaded = useProjects();
  const [filter, setFilter] = useState(ALL);
  const [view, setView] = useState(GRID);

  const projects = useMemo(() => [...loaded].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)), [loaded]);

  const filters = useMemo(() => [ALL, ...new Set(projects.map(typeOf))], [projects]);

  const shown = filter === ALL ? projects : projects.filter((project) => typeOf(project) === filter);

  return (
    <section className="hl-idx hl-wrap" aria-labelledby="idx-title">
      <div className="hl-idx__bar">
        <h1 className="hl-label" id="idx-title">
          Work
        </h1>
        <div className="hl-idx__filters" role="group" aria-label="Show projects by type">
          {filters.map((name) => (
            <button type="button" aria-pressed={filter === name} onClick={() => setFilter(name)} key={name}>
              {name}
            </button>
          ))}
        </div>
        <div className="hl-idx__views" role="group" aria-label="Layout">
          <button type="button" aria-pressed={view === GRID} onClick={() => setView(GRID)}>Grid</button>
          <button type="button" aria-pressed={view === LIST} onClick={() => setView(LIST)}>List</button>
        </div>
      </div>

      {/* The key replays the entrance animation whenever the filter or layout changes. */}
      {view === LIST
        ? <ListView projects={shown} key={`list-${filter}`} />
        : <GridView projects={shown} key={`grid-${filter}`} />}
    </section>
  );
}
