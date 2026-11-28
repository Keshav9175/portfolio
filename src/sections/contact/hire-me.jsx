import { person } from "../../data/home-content";
import LocalTime from "../../components/ui/local-time";
import { Arrow } from "../../components/ui/pill-button";
import { useResume } from "../../data/use-site-data";

/** For recruiters: the short version, with the resume one click away. */
export default function HireMe() {
  const { url: resume, preview } = useResume();
  const hire = `mailto:${person.email}?subject=${encodeURIComponent("Job opportunity")}`;

  return (
    <section className="hl-hire hl-wrap" aria-labelledby="hire-title">
      <div className="hl-hire__card">
        <div className="hl-hire__info">
          <p className="hl-hire__status"><i aria-hidden="true" /> Available for work</p>
          <h1 id="hire-title">Hire me</h1>
          <p className="hl-hire__lead">I design interfaces and build them in code, so what ships looks the way it was designed.</p>
          <dl className="hl-hire__facts">
            <div>
              <dt>Role</dt>
              <dd>UI/UX designer · Frontend developer</dd>
            </div>
            <div>
              <dt>Based in</dt>
              <dd>India · <LocalTime /></dd>
            </div>
            <div>
              <dt>Works with</dt>
              <dd>Claude, Figma, Illustrator, React</dd>
            </div>
          </dl>
          <div className="hl-hire__actions">
            <a className="hl-send" href={resume} target="_blank" rel="noopener noreferrer">
              View resume
              <i aria-hidden="true"><Arrow /></i>
            </a>
            <a className="hl-ghost hl-hire__mail" href={hire}>Email me</a>
          </div>
        </div>

        {/* The resume's first page once one is uploaded (the admin panel makes the
            picture); until then, a placeholder sheet. Either opens the PDF. */}
        <a className="hl-hire__paper" href={resume} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
          {preview ? (
            <span className="hl-hire__sheet is-real">
              <img className="hl-hire__page" src={preview} alt="" />
            </span>
          ) : (
          <span className="hl-hire__sheet">
            <span className="hl-hire__top">
              <img src="/images/avatar.webp" alt="" />
              <span>
                <b>{person.firstName} {person.lastName}</b>
                <small>UI/UX designer · Frontend developer</small>
              </span>
            </span>
            {["72%", "90%", "64%", "84%", "40%", "88%", "70%", "56%", "40%", "86%", "78%", "60%"].map((width, i) => (
              <span className={i % 4 === 0 ? "hl-hire__line is-head" : "hl-hire__line"} style={{ width }} key={i} />
            ))}
            <span className="hl-hire__tag">Resume.pdf</span>
          </span>
          )}
        </a>
      </div>
    </section>
  );
}
