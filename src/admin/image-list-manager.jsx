import { useRef, useState } from "react";
import { deleteUploadedFile, uploadImage } from "./admin-firebase";
import { ImageGrid, UploadBar } from "./image-grid";
import { sectionFor } from "./sections";
import { EmptyState, Notice, PageHeader } from "./ui";
import { useImageList, useToast } from "./hooks";

/** Manages a list of image links kept in one document: skill icons and hover images. */
export default function ImageListManager({ section, collection, docId, field, folder, tile, note = "" }) {
  const { label, about, Icon } = sectionFor(section);
  const noun = label.replace(/s$/, "");
  const { urls, loading, error, setError, save } = useImageList(collection, docId, field);
  const [progress, setProgress] = useState(null);
  const toast = useToast();

  // One change at a time: each change saves the whole list, so two running at
  // once (say a delete during an upload) would overwrite each other.
  const busy = useRef(false);
  const run = async (work, done) => {
    if (busy.current) {
      toast("Please wait until the current change finishes.", "error");
      return;
    }
    busy.current = true;
    try {
      await work();
      if (done) toast(done);
    } catch (e) {
      toast(`Something went wrong: ${e.message}`, "error");
    } finally {
      busy.current = false;
      setProgress(null);
    }
  };

  const upload = (files) => run(async () => {
    const added = [];
    for (const [i, file] of files.entries()) {
      const text = files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : "Uploading…";
      added.push(await uploadImage(file, folder, (p) => setProgress({ value: (i + p) / files.length, label: text })));
    }
    await save([...urls, ...added]);
  }, files.length === 1 ? `${noun} added.` : `${files.length} ${label.toLowerCase()} added.`);

  const replace = (item, file) => run(async () => {
    const url = await uploadImage(file, folder, (p) => setProgress({ value: p, label: "Replacing…" }));
    await save(urls.map((u, i) => (i === item.index ? url : u)));
    await deleteUploadedFile(item.url);
  }, `${noun} replaced.`);

  const remove = (item) => run(async () => {
    await save(urls.filter((_, i) => i !== item.index));
    await deleteUploadedFile(item.url);
  }, `${noun} deleted.`);

  const move = (from, to) => run(async () => {
    const next = [...urls];
    next.splice(to, 0, next.splice(from, 1)[0]);
    await save(next);
  }, null);

  const tiles = urls.map((url, index) => ({ key: `${index}-${url}`, url, index }));

  return (
    <>
      <PageHeader title={label} count={loading ? null : urls.length} description={`${about} ${note}`.trim()} />
      <Notice onClose={() => setError("")}>{error}</Notice>
      <UploadBar onFiles={upload} progress={progress} hint={tile === "icon" ? "SVG or transparent PNG works best." : "Transparent PNG or WEBP works best."} />
      {!loading && !urls.length && !error
        ? <EmptyState icon={Icon} title={`No ${label.toLowerCase()} yet`}>Drop images above and they appear on the site in this order.</EmptyState>
        : <ImageGrid items={tiles} loading={loading} kind={tile} noun={noun} onMove={move} onReplace={replace} onDelete={remove} />}
    </>
  );
}
