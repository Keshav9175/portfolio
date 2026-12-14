import { useEffect, useMemo, useState } from "react";
import { Link, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { FiArrowLeft, FiExternalLink, FiFolder, FiX } from "react-icons/fi";
import { db } from "./db";
import { deleteUploadedFile, uploadImage } from "./admin-firebase";
import { folderFor } from "./paths";
import { sectionFor } from "./sections";
import { Button, ConfirmDelete, EmptyState, Field, ImageField, MoveButtons, Notice, PageHeader, PillAction, Progress, Skeleton, inputClass } from "./ui";
import { useCollection, useToast, useUnsavedGuard } from "./hooks";

const SECTION = sectionFor("projects");
// The colours the Work page gives its cards, in order.
const THEMES = ["#0a37ff", "#ff4820", "#c8f542", "#7a25f9", "#17a673", "#e0218a"];
// Field names match what the portfolio pages read, including "mainDiscription".
const toForm = (p = {}) => ({
  title: p.title ?? "",
  tag: p.tag ?? "",
  shortDesc: p.shortDesc ?? "",
  mainDiscription: p.mainDiscription ?? "",
  liveUrl: p.liveUrl ?? "",
  techStack: Array.isArray(p.techStack) ? p.techStack : [],
  thumbnail: p.thumbnail ?? "",
  images: typeof p.images === "string" ? p.images : "",
});

/** Tools as removable chips. Enter or comma adds one. */
function ToolsInput({ value, onChange }) {
  const [draft, setDraft] = useState("");
  const addAll = (words) => {
    const next = [...value];
    for (const word of words.map((w) => w.trim()).filter(Boolean)) {
      if (!next.some((t) => t.toLowerCase() === word.toLowerCase())) next.push(word);
    }
    if (next.length !== value.length) onChange(next);
  };
  const add = () => { addAll([draft]); setDraft(""); };
  const type = (text) => {
    if (!text.includes(",")) { setDraft(text); return; }
    const parts = text.split(",");
    setDraft(parts.pop());
    addAll(parts);
  };
  return (
    <div className={`${inputClass} flex flex-wrap items-center gap-2 py-2`}>
      {value.map((tool) => (
        <span key={tool} className="inline-flex items-center gap-1 rounded-full border border-[var(--line-strong)] py-1 pr-1 pl-3 text-sm">
          {tool}
          <button type="button" className="grid h-6 w-6 place-items-center rounded-full hover:bg-black/10" onClick={() => onChange(value.filter((t) => t !== tool))} aria-label={`Remove ${tool}`}>
            <FiX className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </span>
      ))}
      <input
        className="min-w-[8rem] flex-1 bg-transparent py-1 outline-none placeholder:text-black/40"
        value={draft}
        onChange={(e) => type(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); add(); }
          if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={add}
        placeholder={value.length ? "Add another" : "Figma, React…"}
        aria-label="Add a tool"
      />
    </div>
  );
}

/** The card as it appears on the Work page. */
function PreviewCard({ form, thumbnail, number }) {
  const color = THEMES[(number - 1) % THEMES.length];
  return (
    <figure>
      <div className="relative overflow-hidden rounded-[28px] p-5" style={{ background: color }}>
        <span className="absolute top-4 left-5 text-[40px] leading-none font-bold" style={{ color: color === "#c8f542" ? "#111" : "#fff" }}>
          {String(number).padStart(2, "0")}
        </span>
        <div className="mt-12 aspect-[16/10] overflow-hidden rounded-[18px] bg-white/20">
          {thumbnail && <img src={thumbnail} alt="" className="h-full w-full object-cover" />}
        </div>
      </div>
      <div className="px-1 pt-4">
        <p className="text-xs font-medium tracking-[.08em] uppercase text-[var(--muted)]">{form.tag || "Project"}</p>
        <p className="mt-1 text-xl font-bold">{form.title || "Project title"}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">{form.shortDesc || "Short description"}</p>
        {form.techStack.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {form.techStack.slice(0, 3).map((t) => <li key={t} className="rounded-full border border-[var(--line-strong)] px-2.5 py-0.5 text-xs lowercase">{t}</li>)}
          </ul>
        )}
      </div>
      <figcaption className="mt-4 text-xs text-[var(--muted)]">Preview of the card on the Work page</figcaption>
    </figure>
  );
}

function ProjectForm({ projects, nextOrder, onSaved, onDelete }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const project = id ? projects.find((p) => p.id === id) : null;
  const original = useMemo(() => toForm(project ?? {}), [project]);
  const [form, setForm] = useState(original);
  const [files, setFiles] = useState({ thumbnail: null, images: null });
  const [errors, setErrors] = useState({});
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");

  const dirty = JSON.stringify(form) !== JSON.stringify(original) || files.thumbnail || files.images;
  useUnsavedGuard(Boolean(dirty) && !progress);

  const set = (key) => (e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: "" }); };
  const tags = [...new Set(projects.map((p) => p.tag?.trim()).filter(Boolean))];
  const position = project ? projects.indexOf(project) + 1 : projects.length + 1;
  const thumbPreview = useMemo(() => (files.thumbnail ? URL.createObjectURL(files.thumbnail) : form.thumbnail), [files.thumbnail, form.thumbnail]);
  useEffect(() => () => { if (files.thumbnail) URL.revokeObjectURL(thumbPreview); }, [files.thumbnail, thumbPreview]);

  const save = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.title.trim()) found.title = "Give the project a title.";
    if (!form.thumbnail && !files.thumbnail) found.thumbnail = "Add a cover image.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setError("");
    try {
      const urls = { thumbnail: form.thumbnail, images: form.images };
      // The project's own folder: kept for good once chosen, even if the title changes.
      const folder = folderFor(project, form.title, projects);
      const queue = ["thumbnail", "images"].filter((k) => files[k]);
      for (const [i, key] of queue.entries()) {
        const name = key === "thumbnail" ? "cover" : "case study";
        urls[key] = await uploadImage(files[key], `projects/${folder}`, (p) => setProgress({ value: (i + p) / queue.length, label: `Uploading ${name} image…` }), key === "thumbnail" ? "cover" : "case-study");
      }
      setProgress({ value: 1, label: "Saving…" });

      const data = {
        title: form.title.trim(),
        tag: form.tag.trim(),
        shortDesc: form.shortDesc.trim(),
        mainDiscription: form.mainDiscription.trim(),
        liveUrl: form.liveUrl.trim(),
        techStack: form.techStack,
        thumbnail: urls.thumbnail,
        images: urls.images,
        folder,
        updatedAt: serverTimestamp(),
      };

      if (project) {
        await updateDoc(doc(db, "projects", project.id), data);
        // Images that were replaced or removed are no longer used anywhere.
        for (const key of ["thumbnail", "images"]) if (project[key] && project[key] !== urls[key]) deleteUploadedFile(project[key]);
      } else {
        await addDoc(collection(db, "projects"), { ...data, order: nextOrder, createdAt: serverTimestamp() });
      }
      toast(project ? `“${data.title}” saved. It's live on the site.` : `“${data.title}” published.`);
      onSaved();
      navigate("/admin/projects");
    } catch (err) {
      setError(`Couldn't save: ${err.message}`);
      setProgress(null);
    }
  };

  if (id && !project) {
    return (
      <EmptyState icon={FiFolder} title="This project doesn't exist" action={<Button to="/admin/projects" icon={FiArrowLeft}>All projects</Button>}>
        It may have been deleted. Go back to the list to pick another one.
      </EmptyState>
    );
  }

  return (
    <form onSubmit={save} noValidate>
      <Link to="/admin/projects" className="mb-2 inline-flex items-center gap-2 py-3 text-sm font-medium text-[var(--muted)] hover:text-black">
        <FiArrowLeft aria-hidden="true" /> All projects
      </Link>
      <PageHeader title={project ? project.title || "Untitled project" : "New project"} description={project ? "Changes go live on the site as soon as you save." : "Fill in the details, add a cover image and publish."}>
        {project && <Button href={`/single-project/${project.id}`} target="_blank" rel="noreferrer" icon={FiExternalLink}>View on site</Button>}
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-6">
          <Notice onClose={() => setError("")}>{error}</Notice>

          <section className="grid gap-5 rounded-[28px] bg-white p-5 md:p-7">
            <h2 className="text-lg font-bold">Details</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Title" error={errors.title}>
                <input className={inputClass} value={form.title} onChange={set("title")} maxLength={120} aria-invalid={!!errors.title} autoFocus={!project} />
              </Field>
              <Field label="Category" hint="Shown above the title, e.g. Product design" optional>
                <input className={inputClass} value={form.tag} onChange={set("tag")} maxLength={60} list="project-tags" />
                <datalist id="project-tags">{tags.map((t) => <option key={t} value={t} />)}</datalist>
              </Field>
            </div>
            <Field label="Short description" hint="One line under the title on cards" optional>
              <input className={inputClass} value={form.shortDesc} onChange={set("shortDesc")} maxLength={200} />
            </Field>
            <Field label="Full description" hint={`Shown on the project page · ${form.mainDiscription.length}/5000`} optional>
              <textarea className={`${inputClass} min-h-40 resize-y`} value={form.mainDiscription} onChange={set("mainDiscription")} maxLength={5000} />
            </Field>
          </section>

          <section className="grid gap-5 rounded-[28px] bg-white p-5 md:p-7">
            <div>
              <h2 className="text-lg font-bold">Images</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">Saved in <code className="font-medium text-black">admin-uploads/projects/{folderFor(project, form.title, projects)}/</code></p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <ImageField
                  label="Cover image"
                  url={form.thumbnail}
                  file={files.thumbnail}
                  onFile={(f) => { setFiles({ ...files, thumbnail: f }); setErrors({ ...errors, thumbnail: "" }); }}
                  onClear={() => setFiles({ ...files, thumbnail: null })}
                  hint="On cards and at the top of the project page"
                />
                {errors.thumbnail && <p className="mt-1.5 text-[13px] text-[var(--danger)]">{errors.thumbnail}</p>}
              </div>
              <ImageField
                label="Case study image"
                optional
                aspect="aspect-[16/10]"
                url={form.images}
                file={files.images}
                onFile={(f) => setFiles({ ...files, images: f })}
                onClear={() => (files.images ? setFiles({ ...files, images: null }) : setForm({ ...form, images: "" }))}
                hint="The long image on the project page"
              />
            </div>
          </section>

          <section className="grid gap-5 rounded-[28px] bg-white p-5 md:p-7">
            <h2 className="text-lg font-bold">Links and tools</h2>
            <Field label="Live link" hint="Website, Figma or Behance link for the “Visit” button" optional>
              <input type="url" className={inputClass} value={form.liveUrl} onChange={set("liveUrl")} placeholder="https://" inputMode="url" />
            </Field>
            <Field label="Tools" hint="Press Enter after each one. The first three show on cards." optional>
              <ToolsInput value={form.techStack} onChange={(techStack) => setForm({ ...form, techStack })} />
            </Field>
          </section>

          <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-[var(--line)] bg-[var(--canvas)]/95 px-4 py-4 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
            <PillAction type="submit" label={progress ? "Saving…" : project ? "Save changes" : "Publish project"} disabled={!!progress} />
            <Button variant="ghost" to="/admin/projects">Cancel</Button>
            {progress && <Progress value={progress.value} label={progress.label} />}
            {project && !progress && <span className="ml-auto hidden md:inline-flex"><ConfirmDelete what={project.title} onConfirm={async () => { await onDelete(project); navigate("/admin/projects"); }} /></span>}
          </div>
          {/* Phones: Delete sits below the save bar, so the bar stays one line and Delete is away from Save. */}
          {project && !progress && (
            <div className="flex items-center justify-between gap-3 rounded-[28px] bg-white p-4 pl-5 md:hidden">
              <span className="text-sm text-[var(--muted)]">Remove this project from the site</span>
              <ConfirmDelete what={project.title} onConfirm={async () => { await onDelete(project); navigate("/admin/projects"); }} />
            </div>
          )}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-10"><PreviewCard form={form} thumbnail={thumbPreview} number={position} /></div>
        </aside>
      </div>
    </form>
  );
}

function ProjectList({ list, onDelete }) {
  const { items, loading, error, setError, move } = list;

  return (
    <>
      <PageHeader title="Projects" count={loading ? null : items.length} description={`${SECTION.about} Use the arrows to change the order.`}>
        <PillAction to="/admin/projects/new" label="Add project" />
      </PageHeader>
      <Notice onClose={() => setError("")}>{error}</Notice>

      {loading && <div className="grid gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[112px] rounded-[24px]" />)}</div>}

      {!loading && !items.length && !error && (
        <EmptyState icon={FiFolder} title="No projects yet" action={<PillAction to="/admin/projects/new" label="Add your first project" />}>
          Projects appear on the Work page and in the home page slider. Add a title, a cover image and a short description to publish one.
        </EmptyState>
      )}

      <ol className="grid gap-3">
        {items.map((project, i) => {
          const color = THEMES[i % THEMES.length];
          return (
            <li key={project.id} className="flex min-w-0 items-center gap-3 rounded-[24px] bg-white p-3 pr-4 md:gap-5">
              <MoveButtons index={i} count={items.length} onMove={move} label={project.title} />
              <Link to={project.id} className="relative block h-[76px] w-[96px] flex-none overflow-hidden rounded-[16px] sm:h-[88px] sm:w-[120px] md:w-[150px]" style={{ background: color }}>
                {project.thumbnail && <img src={project.thumbnail} alt="" className="h-full w-full object-cover" loading="lazy" />}
                <span className="absolute top-1.5 left-1.5 rounded-full px-2 py-0.5 text-xs font-bold" style={{ background: color, color: color === "#c8f542" ? "#111" : "#fff" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
              </Link>
              <Link to={project.id} className="min-w-0 flex-1 rounded-xl">
                {project.tag && <span className="mb-1 inline-block rounded-full border border-[var(--line-strong)] px-2.5 py-0.5 text-[11px] font-medium tracking-[.06em] uppercase">{project.tag}</span>}
                <p className="truncate text-base font-bold sm:text-[17px]">{project.title || "Untitled project"}</p>
                <p className="truncate text-sm text-[var(--muted)]">{project.shortDesc || "No short description"}</p>
              </Link>
              <div className="hidden flex-none items-center gap-1 md:flex">
                <Button variant="ghost" href={`/single-project/${project.id}`} target="_blank" rel="noreferrer" aria-label={`View ${project.title} on the site`} icon={FiExternalLink} />
                <Button to={project.id}>Edit</Button>
                <ConfirmDelete compact what={project.title} onConfirm={() => onDelete(project)} />
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}

export default function ProjectsManager() {
  const list = useCollection("projects");
  const toast = useToast();

  const remove = async (project) => {
    try {
      list.removeLocal(project.id);
      await deleteDoc(doc(db, "projects", project.id));
      toast(`“${project.title}” deleted.`);
      list.reload();
      // Old image files are removed in the background.
      deleteUploadedFile(project.thumbnail);
      deleteUploadedFile(project.images);
    } catch (e) {
      toast(`Couldn't delete: ${e.message}`, "error");
      list.reload();
    }
  };

  if (list.loading) {
    return <ProjectList list={list} onDelete={remove} />;
  }

  return (
    <Routes>
      <Route index element={<ProjectList list={list} onDelete={remove} />} />
      <Route path="new" element={<ProjectForm projects={list.items} nextOrder={list.nextOrder} onSaved={list.reload} onDelete={remove} />} />
      <Route path=":id" element={<ProjectForm projects={list.items} nextOrder={list.nextOrder} onSaved={list.reload} onDelete={remove} />} />
    </Routes>
  );
}
