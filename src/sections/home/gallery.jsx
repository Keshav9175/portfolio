/* global __GALLERY_PHOTOS__ */
import { useCallback, useMemo, useState } from "react";
import { stockArt } from "../../data/home-content";
import Lightbox from "./lightbox";
import useScrollProgress from "../../hooks/use-scroll-progress";
import { useLensPhotos } from "../../data/use-site-data";
import { PHONE, useMedia } from "../../hooks/use-media";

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

// The wall on desktop, and on phones (3 across, 2 down). `start` is the frame
// that begins full screen: the centre one on desktop, top middle on phones.
const WALLS = {
  desktop: { columns: 5, rows: 3, start: 7 },
  phone: { columns: 3, rows: 2, start: 1 },
};

/**
 * Fills every cell of the wall. The first picture goes in the start frame;
 * the rest follow in order. With fewer pictures than cells, they repeat.
 */
const toTiles = (artworks, { columns, rows, start }) => Array.from({ length: columns * rows }, (_, i) => {
  const position = i === start ? 0 : i < start ? i + 1 : i;
  return artworks[position % artworks.length];
});

/**
 * How far to zoom in so the start frame covers the whole screen. Measured with
 * no gaps, as the wall is at the start; transforms don't change these sizes.
 */
function startZoom(wall, { columns, rows, start }) {
  const stage = wall.parentElement;
  const cellW = wall.offsetWidth / columns;
  const cellH = wall.offsetHeight / rows;
  const x = wall.offsetLeft + cellW * ((start % columns) + 0.5);
  const y = wall.offsetTop + cellH * (Math.floor(start / columns) + 0.5);
  return Math.max(
    Math.max(x, stage.clientWidth - x) / (cellW / 2),
    Math.max(y, stage.clientHeight - y) / (cellH / 2),
  );
}

/**
 * Starts on one full-screen picture. Scrolling zooms out until it becomes the
 * start frame of a gallery wall.
 */
export default function Gallery() {
  const uploaded = useLensPhotos();
  const phone = useMedia(PHONE);
  const layout = phone ? WALLS.phone : WALLS.desktop;
  const tiles = useMemo(() => toTiles(uploaded.length ? uploaded : fallback, layout), [uploaded, layout]);
  const [open, setOpen] = useState(null);

  const update = useCallback((progress, el) => {
    const t = Math.min(1, progress / 0.78);
    const eased = t * t * (3 - 2 * t);
    const wall = el.querySelector(".hl-lens__wall");
    el.style.setProperty("--zoom", String(startZoom(wall, layout) ** (1 - eased)));
    el.style.setProperty("--out", String(eased));
    el.classList.toggle("hl-lens--wall", t > 0.96);
  }, [layout]);
  const section = useScrollProgress(update);
  const { columns, rows, start } = layout;
  // Zoom around the middle of the start frame, so it is the one that fills the screen.
  const origin = `${((start % columns) + 0.5) / columns * 100}% ${(Math.floor(start / columns) + 0.5) / rows * 100}%`;

  return (
    <section className={`hl-lens${phone ? " hl-lens--phone" : ""}`} ref={section} aria-labelledby="lens-title">
      <div className="hl-lens__stage">
        <div className="hl-lens__wall" style={{ transformOrigin: origin }}>
          {tiles.map((art, i) => (
            <button
              type="button"
              className="hl-shot"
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
