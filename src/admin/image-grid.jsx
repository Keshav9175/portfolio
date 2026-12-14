import { FiRefreshCw, FiUploadCloud } from "react-icons/fi";
import { ConfirmDelete, Dropzone, MoveButtons, Progress, Skeleton, Touch } from "./ui";

const TILES = {
  poster: { box: "aspect-[3/4]", img: "object-cover", grid: "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4" },
  icon: { box: "aspect-square bg-[var(--canvas)]", img: "object-contain p-[22%]", grid: "grid-cols-2 sm:grid-cols-4 xl:grid-cols-6" },
  photo: { box: "aspect-square bg-[var(--canvas)]", img: "object-contain p-[10%]", grid: "grid-cols-2 sm:grid-cols-4 xl:grid-cols-6" },
  landscape: { box: "aspect-[16/10] bg-[var(--canvas)]", img: "object-cover", grid: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" },
};

/** The drop area at the top of an image section. */
export function UploadBar({ onFiles, progress, hint }) {
  return (
    <Dropzone multiple onFiles={onFiles} disabled={!!progress} className="mb-6 rounded-[28px] border-2 border-dashed border-[var(--line-strong)] bg-white px-5 py-6 md:px-6 md:py-7">
      {progress ? (
        <div className="flex justify-center"><Progress value={progress.value} label={progress.label} /></div>
      ) : (
        <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
          <span className="grid h-12 w-12 flex-none place-items-center rounded-full bg-[var(--ink)] text-white"><FiUploadCloud className="h-5 w-5" aria-hidden="true" /></span>
          <span className="flex-1">
            <span className="block font-medium"><Touch mouse="Drop images here, or click to choose" touch="Tap to add images from your phone" /></span>
            <span className="block text-sm text-[var(--muted)]">{hint}</span>
          </span>
          <span className="rounded-full bg-[var(--ink)] px-5 py-2.5 text-sm font-medium text-white">Choose files</span>
        </div>
      )}
    </Dropzone>
  );
}

/**
 * Images in the order the site shows them, with reorder, replace and delete on each.
 * onCaption adds an editable caption; firstLabel marks the first image (e.g. "Opens full screen").
 */
export function ImageGrid({ items, loading, kind = "poster", noun, onMove, onReplace, onDelete, onCaption, firstLabel }) {
  const tile = TILES[kind];

  if (loading) {
    return <div className={`grid gap-4 ${tile.grid}`}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} className={`${tile.box} rounded-[22px]`} />)}</div>;
  }

  return (
    <ol className={`grid gap-3 md:gap-4 ${tile.grid}`}>
      {items.map((item, i) => (
        <li key={item.key} className="group min-w-0 overflow-hidden rounded-[22px] bg-white">
          <div className={`relative ${tile.box}`}>
            <img src={item.url} alt={`${noun} ${i + 1}`} className={`absolute inset-0 h-full w-full ${tile.img}`} loading="lazy" />
            <span className={`absolute top-2 left-2 rounded-full px-2.5 py-0.5 text-xs font-bold ${i === 0 && firstLabel ? "bg-[var(--lime)]" : "bg-white/90"}`}>
              {i === 0 && firstLabel ? `1 · ${firstLabel}` : i + 1}
            </span>
            <Dropzone onFiles={([file]) => onReplace(item, file)} className="absolute top-2 right-2 grid h-11 w-11 place-items-center rounded-full bg-white/90 opacity-100 transition md:h-8 md:w-8 [@media(hover:hover)]:md:opacity-0 [@media(hover:hover)]:md:group-hover:opacity-100 [@media(hover:hover)]:md:focus-within:opacity-100">
              <FiRefreshCw className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Replace {noun} {i + 1}</span>
            </Dropzone>
          </div>
          {onCaption && (
            <input
              className="mx-2 mt-2 block w-[calc(100%-1rem)] rounded-xl border border-transparent px-2 py-1.5 text-[15px] font-medium outline-none placeholder:font-normal placeholder:text-black/40 hover:border-[var(--line)] focus:border-[var(--blue)] max-md:text-base"
              defaultValue={item.caption}
              placeholder="Add a caption"
              maxLength={60}
              onBlur={(e) => { if (e.target.value.trim() !== (item.caption || "")) onCaption(item, e.target.value.trim()); }}
              onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
              aria-label={`Caption for ${noun.toLowerCase()} ${i + 1}`}
            />
          )}
          <div className="flex flex-wrap items-center justify-between gap-1 p-2">
            <MoveButtons across index={i} count={items.length} onMove={onMove} label={`${noun} ${i + 1}`} />
            <ConfirmDelete compact what={`${noun} ${i + 1}`} onConfirm={() => onDelete(item)} />
          </div>
        </li>
      ))}
    </ol>
  );
}
