import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { FiImage } from "react-icons/fi";
import { db } from "../firebase";
import { deleteUploadedFile, uploadImage } from "./admin-firebase";
import { ImageGrid, UploadBar } from "./image-grid";
import { sectionFor } from "./sections";
import { EmptyState, Notice, PageHeader } from "./ui";
import { useCollection, useToast } from "./hooks";

const SECTION = sectionFor("graphics");

export default function GraphicsManager() {
  const { items, loading, error, setError, reload, move, nextOrder, removeLocal } = useCollection("graphics");
  const [progress, setProgress] = useState(null);
  const toast = useToast();

  const upload = async (files) => {
    let added = 0;
    try {
      for (const [i, file] of files.entries()) {
        const label = files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : "Uploading…";
        const imageUrl = await uploadImage(file, "graphics", (p) => setProgress({ value: (i + p) / files.length, label }));
        await addDoc(collection(db, "graphics"), { imageUrl, order: nextOrder + i, createdAt: serverTimestamp() });
        added += 1;
      }
      toast(added === 1 ? "Graphic added to the gallery." : `${added} graphics added to the gallery.`);
    } catch (e) {
      toast(added ? `${added} uploaded, then one failed: ${e.message}` : `Upload failed: ${e.message}`, "error");
    } finally {
      setProgress(null);
      reload();
    }
  };

  const replace = async (item, file) => {
    try {
      setProgress({ value: 0, label: "Replacing…" });
      const imageUrl = await uploadImage(file, "graphics", (p) => setProgress({ value: p, label: "Replacing…" }));
      await updateDoc(doc(db, "graphics", item.id), { imageUrl, updatedAt: serverTimestamp() });
      await deleteUploadedFile(item.url);
      toast("Graphic replaced.");
    } catch (e) {
      toast(`Couldn't replace it: ${e.message}`, "error");
    } finally {
      setProgress(null);
      reload();
    }
  };

  const remove = async (item) => {
    try {
      removeLocal(item.id);
      await deleteDoc(doc(db, "graphics", item.id));
      await deleteUploadedFile(item.url);
      toast("Graphic deleted.");
    } catch (e) {
      toast(`Couldn't delete it: ${e.message}`, "error");
    }
    reload();
  };

  const tiles = items.map((g) => ({ ...g, key: g.id, url: g.imageUrl }));

  return (
    <>
      <PageHeader title="Graphics" count={loading ? null : items.length} description={`${SECTION.about} Use the arrows to change the order.`} />
      <Notice onClose={() => setError("")}>{error}</Notice>
      <UploadBar onFiles={upload} progress={progress} hint="Pick several at once. They're added to the end of the gallery." />
      {!loading && !items.length && !error
        ? <EmptyState icon={FiImage} title="The gallery is empty">Drop your posters above. They show in the home page gallery in the order you set here.</EmptyState>
        : <ImageGrid items={tiles} loading={loading} kind="poster" noun="Graphic" onMove={move} onReplace={replace} onDelete={remove} />}
    </>
  );
}
