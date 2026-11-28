import { Link } from "react-router-dom";
import { FiExternalLink, FiFileText, FiPlus, FiUploadCloud } from "react-icons/fi";
import { clients as builtInClients, testimonials as builtInTestimonials } from "../data/home-content";
import { sectionFor } from "./sections";
import { Button, PageHeader, PillAction, Skeleton } from "./ui";
import { useCollection, useDocument, useImageList } from "./hooks";

/** One colour block per section, showing what is live on the site right now. */
function Band({ path, count, loading, note, className = "", children }) {
  const s = sectionFor(path);
  const dark = s.ink === "#fff";
  return (
    <section className={`flex min-w-0 flex-col rounded-[32px] p-5 md:p-7 ${className}`} style={{ background: s.color, color: s.ink }} aria-labelledby={`band-${path}`}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={`band-${path}`} className="flex items-center gap-2.5 text-2xl font-bold tracking-[-.01em]">
            {s.label}
            {!loading && count != null && <span className="rounded-full border px-2.5 py-0.5 text-sm font-medium" style={{ borderColor: dark ? "#ffffff66" : "#11111140" }}>{count}</span>}
          </h2>
          <p className="mt-1 max-w-[46ch] text-sm" style={{ opacity: 0.8 }}>{note || s.about}</p>
        </div>
        <PillAction to={`/admin/${path}`} label="Manage" light={dark} />
      </div>
      {loading ? <Skeleton light={dark} className="h-28 w-full" /> : children}
    </section>
  );
}

function Strip({ children }) {
  return <ul className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1">{children}</ul>;
}

export default function Overview() {
  const projects = useCollection("projects");
  const graphics = useCollection("graphics");
  const testimonials = useCollection("testimonials");
  const clients = useCollection("clients");
  const lens = useCollection("lens");
  const icons = useImageList("icons", "b2Pl7McZvSffrLJKcXcX", "skillicons");
  const resume = useDocument("settings", "resume");

  // Until these are imported, the site shows the copies built into the code.
  const letters = testimonials.items.length ? testimonials.items : builtInTestimonials;
  const logos = clients.items.length ? clients.items : builtInClients;

  return (
    <>
      <PageHeader title="Overview" description="Everything that's live on your portfolio right now. Pick a section to change it.">
        <Button href="/" target="_blank" rel="noreferrer" icon={FiExternalLink}>View live site</Button>
        <PillAction to="/admin/projects/new" label="Add project" />
      </PageHeader>

      <div className="grid gap-5 xl:grid-cols-12">
        <Band path="projects" count={projects.items.length} loading={projects.loading} className="xl:col-span-12">
          <Strip>
            {projects.items.map((p, i) => (
              <li key={p.id} className="w-[220px] flex-none">
                <Link to={`/admin/projects/${p.id}`} className="block rounded-[20px] bg-white p-2 text-[var(--ink)] transition-transform hover:-translate-y-0.5">
                  <span className="relative block aspect-[16/10] overflow-hidden rounded-[14px] bg-[var(--canvas)]">
                    {p.thumbnail && <img src={p.thumbnail} alt="" className="h-full w-full object-cover" loading="lazy" />}
                    <span className="absolute top-1.5 left-1.5 rounded-full bg-white/90 px-2 py-0.5 text-xs font-bold">{String(i + 1).padStart(2, "0")}</span>
                  </span>
                  <span className="block truncate px-1.5 pt-2 font-bold">{p.title || "Untitled"}</span>
                  <span className="block truncate px-1.5 pb-1 text-xs text-[var(--muted)]">{p.tag || "Project"}</span>
                </Link>
              </li>
            ))}
            <li className="w-[160px] flex-none">
              <Link to="/admin/projects/new" className="flex h-full min-h-[170px] flex-col items-center justify-center gap-2 rounded-[20px] border-2 border-dashed border-white/50 text-sm font-medium hover:border-white hover:bg-white/10">
                <FiPlus className="h-6 w-6" aria-hidden="true" /> Add project
              </Link>
            </li>
          </Strip>
        </Band>

        <Band path="graphics" count={graphics.items.length} loading={graphics.loading} className="xl:col-span-7">
          {graphics.items.length ? (
            <Strip>
              {graphics.items.map((g, i) => (
                <li key={g.id} className="w-[150px] flex-none overflow-hidden rounded-[16px] bg-white/15">
                  <img src={g.imageUrl} alt={`Graphic ${i + 1}`} className="aspect-[3/4] w-full object-cover" loading="lazy" />
                </li>
              ))}
            </Strip>
          ) : <p className="font-medium">No graphics yet. Upload your first poster.</p>}
        </Band>

        <Band
          path="testimonials"
          count={letters.length}
          loading={testimonials.loading}
          className="xl:col-span-5"
          note={testimonials.items.length ? null : "Showing the letters built into the code. Import them to edit."}
        >
          <ul className="grid gap-2.5">
            {letters.slice(0, 3).map((t, i) => (
              <li key={t.id || i} className="rounded-[18px] bg-white/95 px-4 py-3 text-[var(--ink)]">
                <p className="line-clamp-1 text-sm">“{t.text}”</p>
                <p className="mt-0.5 text-xs text-[var(--muted)]"><strong className="font-medium text-[var(--ink)]">{t.name}</strong> · {t.role}</p>
              </li>
            ))}
            {letters.length > 3 && <li className="px-1 text-sm" style={{ opacity: 0.85 }}>and {letters.length - 3} more</li>}
          </ul>
        </Band>

        <Band
          path="lens"
          count={lens.items.length}
          loading={lens.loading}
          className="xl:col-span-12"
          note={lens.items.length ? null : "Showing placeholder stock photos. Upload your own to replace them."}
        >
          {lens.items.length ? (
            <Strip>
              {lens.items.map((p, i) => (
                <li key={p.id} className="w-[190px] flex-none">
                  <img src={p.imageUrl} alt={p.caption || `Photo ${i + 1}`} className="aspect-[16/10] w-full rounded-[14px] bg-white/10 object-cover" loading="lazy" />
                  {p.caption && <p className="truncate px-1 pt-1.5 text-xs" style={{ opacity: 0.8 }}>{p.caption}</p>}
                </li>
              ))}
            </Strip>
          ) : (
            <Link to="/admin/lens" className="flex min-h-[120px] items-center justify-center gap-2 rounded-[20px] border-2 border-dashed border-white/40 text-sm font-medium hover:border-white hover:bg-white/10">
              <FiPlus className="h-5 w-5" aria-hidden="true" /> Upload your photos
            </Link>
          )}
        </Band>

        <Band
          path="clients"
          count={logos.length}
          loading={clients.loading}
          className="xl:col-span-4"
          note={clients.items.length ? null : "Showing the logos built into the code. Import them to edit."}
        >
          <ul className="grid grid-cols-2 gap-2.5">
            {logos.map((c) => (
              <li key={c.id || c.name} className="grid h-16 place-items-center rounded-[16px] bg-white p-3">
                <img src={c.logo} alt={c.name} className="max-h-full max-w-full object-contain" loading="lazy" />
              </li>
            ))}
          </ul>
        </Band>

        <Band path="skill-icons" count={icons.urls.length} loading={icons.loading} className="xl:col-span-4">
          <ul className="flex flex-wrap gap-2.5">
            {icons.urls.map((url, i) => (
              <li key={url} className="grid h-14 w-14 place-items-center rounded-full bg-white p-3.5">
                <img src={url} alt={`Skill icon ${i + 1}`} className="max-h-full max-w-full" loading="lazy" />
              </li>
            ))}
          </ul>
        </Band>

        <Band
          path="resume"
          loading={resume.loading}
          className="xl:col-span-4"
          note={resume.data ? null : "Nothing uploaded yet, so “View resume” on the Connect page leads nowhere."}
        >
          {resume.data ? (
            <a href={resume.data.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-[18px] bg-white p-3 text-[var(--ink)] transition-transform hover:-translate-y-0.5">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-[var(--canvas)]"><FiFileText aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{resume.data.fileName}</span>
                <span className="block text-xs text-[var(--muted)]">Open the PDF</span>
              </span>
              <FiExternalLink className="flex-none" aria-hidden="true" />
            </a>
          ) : (
            <Link to="/admin/resume" className="flex min-h-[72px] items-center justify-center gap-2 rounded-[18px] border-2 border-dashed border-white/50 text-sm font-medium hover:border-white hover:bg-white/10">
              <FiUploadCloud className="h-5 w-5" aria-hidden="true" /> Upload your resume
            </Link>
          )}
        </Band>
      </div>
    </>
  );
}
