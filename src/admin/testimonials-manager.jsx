import { useMemo, useState } from "react";
import { Link, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc, writeBatch } from "firebase/firestore";
import { FiArrowLeft, FiDownload, FiMessageSquare } from "react-icons/fi";
import { db } from "../firebase";
import { testimonials as builtIn } from "../data/home-content";
import { sectionFor } from "./sections";
import { Button, ConfirmDelete, EmptyState, Field, MoveButtons, Notice, PageHeader, PillAction, Skeleton, inputClass } from "./ui";
import { useCollection, useToast, useUnsavedGuard } from "./hooks";

const SECTION = sectionFor("testimonials");
// The paper and ink of the letters on the home page, in order.
const PAPERS = [
  { paper: "#e9dfc9", ink: "#2b2419", wax: "#a32a1c" },
  { paper: "#c3a074", ink: "#2d1f0f", wax: "#23201d" },
  { paper: "#2b2a2e", ink: "#ece6da", wax: "#b4872f" },
  { paper: "#ccd3d6", ink: "#1c2830", wax: "#1f3f8f" },
];
const initials = (name) => name.split(" ").map((p) => p.charAt(0)).join("").slice(0, 3).toUpperCase();

function Letter({ item, index, children }) {
  const look = PAPERS[index % PAPERS.length];
  return (
    <figure className="relative flex h-full flex-col rounded-[24px] p-6" style={{ background: look.paper, color: look.ink }}>
      <span className="absolute top-5 right-5 grid h-11 w-11 place-items-center rounded-full text-xs font-bold text-white" style={{ background: look.wax }} aria-hidden="true">
        {initials(item.name || "?")}
      </span>
      <blockquote className="line-clamp-5 pr-12 text-[15px] leading-relaxed">“{item.text || "What they said about working with you."}”</blockquote>
      <figcaption className="mt-auto pt-5">
        <strong className="block">{item.name || "Name"}</strong>
        <span className="text-sm opacity-75">{item.role || "Role"}</span>
      </figcaption>
      {children}
    </figure>
  );
}

function TestimonialForm({ items, nextOrder, onSaved, onDelete }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const item = id ? items.find((t) => t.id === id) : null;
  const original = useMemo(() => ({ name: item?.name ?? "", role: item?.role ?? "", text: item?.text ?? "" }), [item]);
  const [form, setForm] = useState(original);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useUnsavedGuard(JSON.stringify(form) !== JSON.stringify(original) && !saving);

  const set = (key) => (e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: "" }); };

  const save = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.name.trim()) found.name = "Add the person's name.";
    if (!form.text.trim()) found.text = "Add what they said.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setError("");
    const data = { name: form.name.trim(), role: form.role.trim(), text: form.text.trim(), updatedAt: serverTimestamp() };
    try {
      if (item) await updateDoc(doc(db, "testimonials", item.id), data);
      else await addDoc(collection(db, "testimonials"), { ...data, order: nextOrder, createdAt: serverTimestamp() });
      toast(item ? "Testimonial saved." : `Letter from ${data.name} published.`);
      onSaved();
      navigate("/admin/testimonials");
    } catch (err) {
      setError(`Couldn't save: ${err.message}`);
      setSaving(false);
    }
  };

  if (id && !item) {
    return (
      <EmptyState icon={FiMessageSquare} title="This testimonial doesn't exist" action={<Button to="/admin/testimonials" icon={FiArrowLeft}>All testimonials</Button>}>
        It may have been deleted.
      </EmptyState>
    );
  }

  const position = item ? items.indexOf(item) : items.length;

  return (
    <form onSubmit={save} noValidate>
      <Link to="/admin/testimonials" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] hover:text-black">
        <FiArrowLeft aria-hidden="true" /> All testimonials
      </Link>
      <PageHeader title={item ? `Letter from ${item.name}` : "New testimonial"} description="Shown as a sealed letter in the “Kind words” section." />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="grid content-start gap-5 rounded-[28px] bg-white p-5 md:p-7">
          <Notice onClose={() => setError("")}>{error}</Notice>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Name" error={errors.name}>
              <input className={inputClass} value={form.name} onChange={set("name")} maxLength={80} autoFocus={!item} aria-invalid={!!errors.name} />
            </Field>
            <Field label="Role" hint="e.g. Developer, or Owner at EZmix" optional>
              <input className={inputClass} value={form.role} onChange={set("role")} maxLength={80} />
            </Field>
          </div>
          <Field label="What they said" error={errors.text} hint={`${form.text.length}/800`}>
            <textarea className={`${inputClass} min-h-44 resize-y`} value={form.text} onChange={set("text")} maxLength={800} aria-invalid={!!errors.text} />
          </Field>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <PillAction type="submit" label={saving ? "Saving…" : item ? "Save changes" : "Publish testimonial"} disabled={saving} />
            <Button variant="ghost" to="/admin/testimonials">Cancel</Button>
            {item && <span className="ml-auto"><ConfirmDelete what={`the letter from ${item.name}`} onConfirm={async () => { await onDelete(item); navigate("/admin/testimonials"); }} /></span>}
          </div>
        </section>
        <aside>
          <div className="lg:sticky lg:top-10">
            <Letter item={form} index={position} />
            <p className="mt-3 text-xs text-[var(--muted)]">Preview of the letter on the home page</p>
          </div>
        </aside>
      </div>
    </form>
  );
}

function TestimonialList({ list, onDelete }) {
  const { items, loading, error, setError, move, reload } = list;
  const toast = useToast();
  const [importing, setImporting] = useState(false);

  // The home page shows the letters built into the code until this collection has any.
  const importBuiltIn = async () => {
    setImporting(true);
    const batch = writeBatch(db);
    builtIn.forEach((t, i) => batch.set(doc(collection(db, "testimonials")), { ...t, order: i + 1, createdAt: serverTimestamp() }));
    try {
      await batch.commit();
      toast(`Imported ${builtIn.length} testimonials. You can edit them now.`);
      await reload();
    } catch (e) {
      toast(`Import failed: ${e.message}`, "error");
    }
    setImporting(false);
  };

  return (
    <>
      <PageHeader title="Testimonials" count={loading ? null : items.length} description={SECTION.about}>
        <PillAction to="/admin/testimonials/new" label="Add testimonial" />
      </PageHeader>
      <Notice onClose={() => setError("")}>{error}</Notice>

      {loading && <div className="grid gap-4 md:grid-cols-2">{[0, 1].map((i) => <Skeleton key={i} className="h-56 rounded-[24px]" />)}</div>}

      {!loading && !items.length && !error && (
        <EmptyState
          icon={FiMessageSquare}
          title={`The site is showing ${builtIn.length} built-in letters`}
          action={<Button variant="primary" icon={FiDownload} onClick={importBuiltIn} disabled={importing}>{importing ? "Importing…" : `Import the ${builtIn.length} letters`}</Button>}
        >
          They're written into the code, so they can't be edited here yet. Import them once, then edit, reorder or add new ones.
        </EmptyState>
      )}

      <ol className="grid gap-4 md:grid-cols-2">
        {items.map((item, i) => (
          <li key={item.id} className="flex flex-col gap-2">
            <Link to={item.id} className="block flex-1 rounded-[24px] transition-transform hover:-translate-y-0.5" aria-label={`Edit the letter from ${item.name}`}>
              <Letter item={item} index={i} />
            </Link>
            <div className="flex items-center justify-between px-1">
              <MoveButtons across index={i} count={items.length} onMove={move} label={`the letter from ${item.name}`} />
              <div className="flex items-center gap-1">
                <Button to={item.id}>Edit</Button>
                <ConfirmDelete compact what={`the letter from ${item.name}`} onConfirm={() => onDelete(item)} />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export default function TestimonialsManager() {
  const list = useCollection("testimonials");
  const toast = useToast();

  const remove = async (item) => {
    try {
      list.removeLocal(item.id);
      await deleteDoc(doc(db, "testimonials", item.id));
      toast(`Letter from ${item.name} deleted.`);
      await list.reload();
    } catch (e) {
      toast(`Couldn't delete: ${e.message}`, "error");
      list.reload();
    }
  };

  if (list.loading) return <TestimonialList list={list} onDelete={remove} />;

  return (
    <Routes>
      <Route index element={<TestimonialList list={list} onDelete={remove} />} />
      <Route path="new" element={<TestimonialForm items={list.items} nextOrder={list.nextOrder} onSaved={list.reload} onDelete={remove} />} />
      <Route path=":id" element={<TestimonialForm items={list.items} nextOrder={list.nextOrder} onSaved={list.reload} onDelete={remove} />} />
    </Routes>
  );
}
