import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc, writeBatch } from "firebase/firestore";
import { FiBriefcase, FiDownload, FiRefreshCw } from "react-icons/fi";
import { db } from "./db";
import { clients as builtIn } from "../data/home-content";
import { deleteUploadedFile, uploadImage } from "./admin-firebase";
import { sectionFor } from "./sections";
import { Button, ConfirmDelete, Dropzone, EmptyState, Field, ImageField, MoveButtons, Notice, PageHeader, PillAction, Progress, Skeleton, inputClass } from "./ui";
import { useCollection, useToast } from "./hooks";

const SECTION = sectionFor("clients");

function AddClient({ nextOrder, onAdded }) {
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const toast = useToast();

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim() || !file) { setError(!name.trim() ? "Add the client's name." : "Add their logo."); return; }
    setError("");
    try {
      const logo = await uploadImage(file, "clients", (p) => setProgress({ value: p, label: "Uploading logo…" }));
      await addDoc(collection(db, "clients"), { name: name.trim(), logo, order: nextOrder, createdAt: serverTimestamp() });
      toast(`${name.trim()} added.`);
      setName("");
      setFile(null);
      onAdded();
    } catch (err) {
      setError(`Couldn't add it: ${err.message}`);
    }
    setProgress(null);
  };

  return (
    <form onSubmit={add} noValidate className="mb-8 grid gap-5 rounded-[28px] bg-white p-5 md:grid-cols-[220px_minmax(0,1fr)] md:p-7">
      <ImageField label="Logo" url="" file={file} onFile={setFile} onClear={() => setFile(null)} aspect="aspect-[2/1]" hint="SVG or transparent PNG" />
      <div className="grid content-start gap-5">
        <h2 className="text-lg font-bold">Add a client</h2>
        <Notice onClose={() => setError("")}>{error}</Notice>
        <Field label="Client name" hint="Read out by screen readers in place of the logo">
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
        </Field>
        <div className="flex flex-wrap items-center gap-4">
          <PillAction type="submit" label={progress ? "Adding…" : "Add client"} disabled={!!progress} />
          {progress && <Progress value={progress.value} label={progress.label} />}
        </div>
      </div>
    </form>
  );
}

// The built-in logos (shown while no clients are saved) point at these files,
// so deleting or replacing an imported one must not remove the file itself.
const usedByFallback = (url) => builtIn.some((client) => client.logo === url);

export default function ClientsManager() {
  const { items, loading, error, setError, reload, move, nextOrder, removeLocal } = useCollection("clients");
  const [importing, setImporting] = useState(false);
  const [busy, setBusy] = useState("");
  const toast = useToast();

  // The site shows the logos built into the code until this collection has any.
  const importBuiltIn = async () => {
    setImporting(true);
    const batch = writeBatch(db);
    builtIn.forEach((c, i) => batch.set(doc(collection(db, "clients")), { name: c.name, logo: c.logo, order: i + 1, createdAt: serverTimestamp() }));
    try {
      await batch.commit();
      toast(`Imported ${builtIn.length} client logos.`);
      await reload();
    } catch (e) {
      toast(`Import failed: ${e.message}`, "error");
    }
    setImporting(false);
  };

  const rename = async (client, name) => {
    if (!name.trim() || name.trim() === client.name) return;
    try {
      await updateDoc(doc(db, "clients", client.id), { name: name.trim(), updatedAt: serverTimestamp() });
      toast("Name saved.");
      reload();
    } catch (e) {
      toast(`Couldn't rename: ${e.message}`, "error");
    }
  };

  const replace = async (client, file) => {
    setBusy(client.id);
    try {
      const logo = await uploadImage(file, "clients");
      await updateDoc(doc(db, "clients", client.id), { logo, updatedAt: serverTimestamp() });
      if (!usedByFallback(client.logo)) await deleteUploadedFile(client.logo);
      toast(`${client.name}'s logo replaced.`);
      reload();
    } catch (e) {
      toast(`Couldn't replace it: ${e.message}`, "error");
    }
    setBusy("");
  };

  const remove = async (client) => {
    try {
      removeLocal(client.id);
      await deleteDoc(doc(db, "clients", client.id));
      if (!usedByFallback(client.logo)) await deleteUploadedFile(client.logo);
      toast(`${client.name} removed.`);
    } catch (e) {
      toast(`Couldn't delete: ${e.message}`, "error");
    }
    reload();
  };

  return (
    <>
      <PageHeader title="Client logos" count={loading ? null : items.length} description={SECTION.about} />
      <Notice onClose={() => setError("")}>{error}</Notice>

      {loading && <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-44 rounded-[22px]" />)}</div>}

      {!loading && !items.length && !error && (
        <div className="mb-8">
          <EmptyState
            icon={FiBriefcase}
            title={`The site is showing ${builtIn.length} built-in logos`}
            action={<Button variant="primary" icon={FiDownload} onClick={importBuiltIn} disabled={importing}>{importing ? "Importing…" : `Import the ${builtIn.length} logos`}</Button>}
          >
            {builtIn.map((c) => c.name).join(", ")} are written into the code. Import them once to manage them here, or add a new client below.
          </EmptyState>
        </div>
      )}

      {!loading && <AddClient nextOrder={nextOrder} onAdded={reload} />}

      <ol className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
        {items.map((client, i) => (
          <li key={client.id} className="group min-w-0 overflow-hidden rounded-[22px] bg-white">
            <div className="relative grid aspect-[2/1] place-items-center bg-[var(--canvas)] p-4 md:p-6">
              <img src={client.logo} alt={client.name} className="max-h-full max-w-full object-contain" loading="lazy" />
              <Dropzone onFiles={([f]) => replace(client, f)} disabled={busy === client.id} className="absolute top-2 right-2 grid h-11 w-11 place-items-center rounded-full bg-white opacity-100 transition md:h-8 md:w-8 [@media(hover:hover)]:md:opacity-0 [@media(hover:hover)]:md:group-hover:opacity-100 [@media(hover:hover)]:md:focus-within:opacity-100">
                <FiRefreshCw className={`h-4 w-4 ${busy === client.id ? "animate-spin" : ""}`} aria-hidden="true" />
                <span className="sr-only">Replace {client.name}'s logo</span>
              </Dropzone>
            </div>
            <div className="grid gap-2 p-3">
              <input
                className="w-full rounded-xl border border-transparent px-2 py-1.5 text-base font-medium outline-none hover:border-[var(--line)] focus:border-[var(--blue)]"
                defaultValue={client.name}
                onBlur={(e) => rename(client, e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
                aria-label={`Name of client ${i + 1}`}
              />
              <div className="flex flex-wrap items-center justify-between gap-1">
                <MoveButtons across index={i} count={items.length} onMove={move} label={client.name} />
                <ConfirmDelete compact what={client.name} onConfirm={() => remove(client)} />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
