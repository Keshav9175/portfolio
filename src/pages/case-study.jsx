import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore/lite";
import { db } from "../data/db";
import { ERROR_EMOJI } from "../components/ui/error-emoji";
import ErrorState from "../components/ui/error-state";
import PillButton, { Arrow } from "../components/ui/pill-button";

const typeOf = (project) => {
  const tag = project.tag?.trim().toLowerCase();
  return tag ? tag[0].toUpperCase() + tag.slice(1) : "Project";
};

const isUrl = (value) => typeof value === "string" && /^https?:\/\//.test(value.trim());

/** Where the live link goes, in words. */
const linkLabel = (url) => (/figma\.com/.test(url) ? "View in Figma" : "Visit live site");
const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/** Loads every project once, so the page can also link to the next one. */
function useProjectList() {
  const [state, setState] = useState({ status: "loading", projects: [] });

  useEffect(() => {
    let active = true;
    getDocs(collection(db, "projects"))
      .then((snap) => {
        if (!active) return;
        const projects = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setState({ status: "ready", projects });
      })
      .catch(() => active && setState({ status: "error", projects: [] }));
    return () => { active = false; };
  }, []);

  return state;
}

function NotFound() {
  return (
    <ErrorState code="404" emoji={ERROR_EMOJI.lost} title="This project" accent="isn't here" text="It may have been moved or removed. The rest of my work is one click away.">
      <PillButton label="See all work" to="/project" />
    </ErrorState>
  );
}

function LoadFailed() {
  return (
    <ErrorState code="500" emoji={ERROR_EMOJI.offline} title="This project" accent="didn't load" text="Check your internet connection and try again.">
      <PillButton label="Try again" onClick={() => window.location.reload()} />
      <PillButton label="See all work" to="/project" variant="ghost" />
    </ErrorState>
  );
}

/** A project's case study page, in the same style as the rest of the site. */
export default function CaseStudy() {
  const { id } = useParams();
  const { status, projects } = useProjectList();

  if (status === "loading") return <div className="hl-page hl-case__loading" aria-busy="true" />;
  if (status === "error") return <div className="hl-page"><LoadFailed /></div>;

  const index = projects.findIndex((p) => p.id === id);
  if (index < 0) return <div className="hl-page"><NotFound /></div>;

  const project = projects[index];
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;
  const stack = Array.isArray(project.techStack) ? project.techStack.map((t) => t.trim()).filter(Boolean) : [];
  const paragraphs = (project.mainDiscription || project.fullDesc || "").split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const live = isUrl(project.liveUrl) ? project.liveUrl.trim() : null;
  const study = isUrl(project.images) ? project.images.trim() : null;

  return (
    <div className="hl-page">
      <article className="hl-case" key={project.id}>
        <header className="hl-case__head hl-wrap">
          <Link className="hl-case__back" to="/project">
            <span aria-hidden="true">←</span> All work
          </Link>
          <div className="hl-case__intro">
            <div>
              <p className="hl-label">{typeOf(project)}</p>
              <h1>{project.title}</h1>
              {project.shortDesc && <p className="hl-case__lead">{project.shortDesc.trim()}</p>}
            </div>
            {live && (
              <a className="hl-send" href={live} target="_blank" rel="noopener noreferrer">
                {linkLabel(live)}
                <i aria-hidden="true"><Arrow /></i>
              </a>
            )}
          </div>
        </header>

        {project.thumbnail && (
          <div className="hl-case__hero hl-wrap">
            <img src={project.thumbnail} alt={`${project.title} preview`} fetchPriority="high" />
          </div>
        )}

        <section className="hl-case__overview hl-wrap" aria-labelledby="overview-title">
          <dl className="hl-case__facts">
            <div>
              <dt>Type</dt>
              <dd>{typeOf(project)}</dd>
            </div>
            {stack.length > 0 && (
              <div>
                <dt>Built with</dt>
                <dd>
                  <ul className="hl-case__chips">
                    {stack.map((tool) => <li key={tool}>{tool}</li>)}
                  </ul>
                </dd>
              </div>
            )}
            {live && (
              <div>
                <dt>Link</dt>
                <dd><a href={live} target="_blank" rel="noopener noreferrer">{hostOf(live)} ↗</a></dd>
              </div>
            )}
          </dl>
          <div className="hl-case__about">
            <h2 id="overview-title">About the project</h2>
            {paragraphs.length ? paragraphs.map((text) => <p key={text}>{text}</p>) : <p>{project.shortDesc}</p>}
          </div>
        </section>

        {study && (
          <section className="hl-case__study hl-wrap" aria-labelledby="study-title">
            <h2 className="hl-label" id="study-title">The case study</h2>
            <img src={study} alt={`${project.title} case study`} loading="lazy" />
          </section>
        )}

        {next && (
          <section className="hl-case__next hl-wrap" aria-label="Next project">
            <Link className="hl-case__nextcard" to={`/single-project/${next.id}`} aria-label={`Next project: ${next.title}`}>
              <span className="hl-case__nexttext">
                <span className="hl-label">Next project</span>
                <span className="hl-case__nexttitle">{next.title}</span>
                <span className="hl-case__nextmeta">
                  <span className="hl-case__nexttype">{typeOf(next)}</span>
                  <span className="hl-case__nextarrow" aria-hidden="true"><Arrow /></span>
                </span>
              </span>
              <span className="hl-case__nextshot">
                <img src={next.thumbnail} alt="" loading="lazy" />
              </span>
            </Link>
          </section>
        )}
      </article>
    </div>
  );
}
