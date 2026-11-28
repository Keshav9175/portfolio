/* global __GALLERY_PHOTOS__ */
import { useCallback, useMemo, useState } from "react";
import { stockArt } from "../../data/home-content";
import Lightbox from "./lightbox";
import useScrollProgress from "../../hooks/use-scroll-progress";
import { useLensPhotos } from "../../data/use-site-data";

// Used until photos are uploaded in the admin panel: images in
// public/images/gallery, or else stock pictures.
const fallback = __GALLERY_PHOTOS__.length
  ? __GALLERY_PHOTOS__.map((file) => {
    const src = `/images/gallery/${encodeURIComponent(file)}`;
    return { src, large: src, caption: file.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") };
  })
  : stockArt.map(({ id, caption }) => ({
    src: `https://picsum.photos/id/${id}/960/600`,
    large: `https://picsum.photos/id/${id}/1600/1000`,
    caption,
  }));

const COLUMNS = 5;
const ROWS = 3;
const CENTRE = Math.floor((COLUMNS * ROWS) / 2);

/**
 * Fills every cell of the wall. The first picture goes in the centre frame,
 * which is the one that starts full screen. With fewer pictures than cells, they repeat.
 */
const toTiles = (artworks) => Array.from({ length: COLUMNS * ROWS }, (_, i) => {
  const position = i === CENTRE ? 0 : i < CENTRE ? i + 1 : i;
  return artworks[position % artworks.length];
});

/**
 * Starts on one full-screen picture. Scrolling zooms out until it becomes the
 * middle frame of a gallery wall.
 */
export default function Gallery() {
  const uploaded = useLensPhotos();
  const tiles = useMemo(() => toTiles(uploaded.length ? uploaded : fallback), [uploaded]);
  const [open, setOpen] = useState(null);

  const update = useCallback((progress, el) => {
    const t = Math.min(1, progress / 0.78);
    const eased = t * t * (3 - 2 * t);
    // The centre frame is one fifth of the wall wide, so 5x fills the screen.
    el.style.setProperty("--zoom", String(COLUMNS ** (1 - eased)));
    el.style.setProperty("--out", String(eased));
    el.classList.toggle("hl-lens--wall", t > 0.96);
  }, []);
  const section = useScrollProgress(update);

  return (
    <section className="hl-lens" ref={section} aria-labelledby="lens-title">
      <div className="hl-lens__stage">
        <div className="hl-lens__wall">
          {tiles.map((art, i) => (
            <button
              type="button"
              className="hl-shot"
              style={{ "--column": (i % COLUMNS) - 2 }}
              onClick={() => setOpen({ src: art.large, caption: art.caption })}
              aria-label={art.caption ? `Open ${art.caption}` : `Open photo ${i + 1}`}
              key={i}
            >
              <img loading="lazy" decoding="async" src={art.src} alt="" draggable={false} />
              <span>{art.caption}</span>
            </button>
          ))}
        </div>
        <h2 className="hl-lens__title" id="lens-title">Through<br />my lens</h2>
        <p className="hl-lens__hint">Scroll to step back</p>
      </div>
      <Lightbox item={open} onClose={() => setOpen(null)} />
    </section>
  );
}
