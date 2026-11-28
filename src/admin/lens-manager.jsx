import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { deleteUploadedFile, uploadImage } from "./admin-firebase";
import { ImageGrid, UploadBar } from "./image-grid";
import { sectionFor } from "./sections";
import { EmptyState, Notice, PageHeader } from "./ui";
import { useCollection, useToast } from "./hooks";

const SECTION = sectionFor("lens");

// "golden-hour_beach.jpg" becomes "golden hour beach", a starting caption you can edit.
const captionFrom = (file) => file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim().slice(0, 60);

export default function LensManager() {
  const { items, loading, error, setError, reload, move, nextOrder, removeLocal } = useCollection("lens");
  const [progress, setProgress] = useState(null);
  const toast = useToast();

  const upload = async (files) => {
    let added = 0;
    try {
      for (const [i, file] of files.entries()) {
        const label = files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : "Uploading…";
        const imageUrl = await uploadImage(file, "lens", (p) => setProgress({ value: (i + p) / files.length, label }));
        await addDoc(collection(db, "lens"), { imageUrl, caption: captionFrom(file), order: nextOrder + i, createdAt: serverTimestamp() });
        added += 1;
      }
      toast(added === 1 ? "Photo added." : `${added} photos added.`);
    } catch (e) {
      toast(added ? `${added} uploaded, then one failed: ${e.message}` : `Upload failed: ${e.message}`, "error");
    } finally {
      setProgress(null);
      reload();
    }
  };

  const caption = async (item, text) => {
    try {
      await updateDoc(doc(db, "lens", item.id), { caption: text, updatedAt: serverTimestamp() });
      toast("Caption saved.");
      reload();
    } catch (e) {
      toast(`Couldn't save the caption: ${e.message}`, "error");
    }
  };

  const replace = async (item, file) => {
    try {
      const imageUrl = await uploadImage(file, "lens", (p) => setProgress({ value: p, label: "Replacing…" }));
      await updateDoc(doc(db, "lens", item.id), { imageUrl, updatedAt: serverTimestamp() });
      await deleteUploadedFile(item.url);
      toast("Photo replaced.");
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
      await deleteDoc(doc(db, "lens", item.id));
      await deleteUploadedFile(item.url);
      toast("Photo deleted.");
    } catch (e) {
      toast(`Couldn't delete it: ${e.message}`, "error");
    }
    reload();
  };

  const tiles = items.map((p) => ({ ...p, key: p.id, url: p.imageUrl }));

  return (
    <>
      <PageHeader
        title="Through my lens"
        count={loading ? null : items.length}
        description={`${SECTION.about} The first photo opens full screen. The wall has 15 frames, so with fewer photos some repeat.`}
      />
      <Notice onClose={() => setError("")}>{error}</Notice>
      <UploadBar onFiles={upload} progress={progress} hint="Landscape photos work best. Pick several at once; the file name becomes the caption." />
      {!loading && !items.length && !error
        ? (
          <EmptyState icon={SECTION.Icon} title="The site is showing stock photos">
            Until you upload your own, this section uses placeholder pictures from Lorem Picsum. Drop your photos above to replace them.
          </EmptyState>
        )
        : <ImageGrid items={tiles} loading={loading} kind="landscape" noun="Photo" firstLabel="Opens full screen" onMove={move} onReplace={replace} onDelete={remove} onCaption={caption} />}
    </>
  );
}
