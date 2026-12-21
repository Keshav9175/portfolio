import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Lightbox from "./lightbox";
import useScrollProgress from "../../hooks/use-scroll-progress";
import { useLensPhotos } from "../../data/use-site-data";
import { PHONE, useMedia } from "../../hooks/use-media";

// Riso inks: the paper colour and the three colours each photo is printed in.
const PAPER = [247, 243, 238];
const INKS = { blue: [0, 120, 191], orange: [255, 72, 32], purple: [122, 37, 249] };

/**
 * Pieces of the collage, in stacking order. Each is cut to a shape, printed in
 * one ink with a second ink showing off-register behind it.
 * box: left, top, width, height in % of the screen (height 0 = square).
 * from: how far out it starts, in vw, vh and degrees. Kept small so the pieces
 * are on screen from the first moment and drift into place, never an empty page.
 */
const PIECES = [
  { shape: "circle", ink: "blue", under: "purple", rot: 0, from: [-14, -12, -16], desktop: [14, 12, 26, 0], phone: [12, 13, 46, 0] },
  { shape: "arch", ink: "purple", under: "blue", rot: 3, from: [0, -18, 10], desktop: [44, 8, 17, 58], phone: [58, 9, 30, 30] },
  { shape: "torn", ink: "orange", under: "purple", rot: -3, from: [-10, 16, -9], desktop: [20, 62, 42, 24], phone: [12, 61, 74, 13] },
  { shape: "rect", ink: "purple", under: "orange", rot: -7, from: [14, -14, 15], desktop: [64, 12, 14, 30], phone: [14, 39, 32, 19] },
  { shape: "pill", ink: "blue", under: "orange", rot: 4, from: [16, 8, 13], desktop: [82, 14, 9, 42], phone: [80, 41, 13, 22] },
  { shape: "rect", ink: "orange", under: "blue", rot: 5, from: [12, 16, -12], desktop: [62, 46, 17, 28], phone: [50, 42, 28, 16] },
  { shape: "circle", ink: "purple", under: "blue", rot: 0, from: [-8, 14, 22], desktop: [34, 40, 11, 0], phone: [38, 30, 22, 0] },
];

// Which uploaded photo each piece shows (by position in the admin list).
const PHOTO_FOR_PIECE = [0, 3, 6, 1, 12, 5, 9];

// Strips of clear tape: left %, top %, rotation.
const TAPE = { desktop: [[16, 10, -14], [50, 6, 6], [22, 60, 10], [86, 18, -8]], phone: [[14, 11, -14], [64, 7, 8], [40, 59, 6]] };

// Four-point stars: colour, left %, top %, size in px.
const STARS = {
  desktop: [["orange", 59, 5, 64], ["purple", 9, 78, 44], ["blue", 92, 58, 30]],
  phone: [["orange", 84, 31, 40], ["purple", 8, 88, 30]],
};

const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

/** One duotone filter per ink: greyscale, a little extra contrast, then ink → paper. */
function DuotoneFilters() {
  const table = (channel) => (ink) => `${(ink[channel] / 255).toFixed(3)} ${(PAPER[channel] / 255).toFixed(3)}`;
  return (
    <svg className="hl-riso__defs" aria-hidden="true" focusable="false">
      {Object.entries(INKS).map(([name, ink]) => (
        <filter id={`riso-${name}`} colorInterpolationFilters="sRGB" key={name}>
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="1.35" intercept="-.12" />
            <feFuncG type="linear" slope="1.35" intercept="-.12" />
            <feFuncB type="linear" slope="1.35" intercept="-.12" />
          </feComponentTransfer>
          <feComponentTransfer>
            <feFuncR type="table" tableValues={table(0)(ink)} />
            <feFuncG type="table" tableValues={table(1)(ink)} />
            <feFuncB type="table" tableValues={table(2)(ink)} />
          </feComponentTransfer>
        </filter>
      ))}
    </svg>
  );
}

// Photos are prepared one at a time, so only one full-size camera image is ever decoded at once.
let queue = Promise.resolve();
const enqueue = (task) => (queue = queue.then(task, task));
const canFilter = typeof CanvasRenderingContext2D !== "undefined" && "filter" in CanvasRenderingContext2D.prototype;

/**
 * A photo shrunk to the size it is shown at and printed in its ink once, on two
 * small canvases (ink, and full colour for hover). The uploaded originals can be
 * camera-sized (48 MP); filtering those live on every frame is what made the
 * section lag. Starts only when `active`.
 */
function RisoPhoto({ src, ink, active }) {
  const box = useRef(null);
  const inked = useRef(null);
  const colour = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!src || !active) return undefined;
    let cancelled = false;
    setReady(false);
    enqueue(async () => {
      if (cancelled || !box.current) return;
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      try { await img.decode(); } catch { return; }
      if (cancelled || !box.current) return;
      const { width, height } = box.current.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const scale = Math.min(1, Math.max((width * dpr) / img.naturalWidth, (height * dpr) / img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const small = await createImageBitmap(img, { resizeWidth: w, resizeHeight: h, resizeQuality: "high" });
      img.src = "";
      if (cancelled || !inked.current || !colour.current) { small.close(); return; }
      for (const [canvas, filter] of [[colour.current, "none"], [inked.current, canFilter ? `url(#riso-${ink})` : "none"]]) {
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.filter = filter;
        ctx.drawImage(small, 0, 0);
      }
      small.close();
      setReady(true);
    });
    return () => { cancelled = true; };
  }, [src, ink, active]);

  return (
    <span className={`hl-riso__ink${ready ? " is-ready" : ""}${canFilter ? "" : " is-css-filter"}`} ref={box}>
      <canvas className="hl-riso__inked" ref={inked} />
      <canvas className="hl-riso__colour" ref={colour} />
    </span>
  );
}

const Star = ({ ink, left, top, size }) => (
  <svg className="hl-riso__star hl-riso__decor" style={{ left: `${left}%`, top: `${top}%`, color: `var(--riso-${ink})` }} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
    <path fill="currentColor" d="M50 0 58 38 100 50 58 62 50 100 42 62 0 50 42 38Z" />
  </svg>
);

/**
 * A riso-printed zine cover made from the photos. Scrolling flies the cut-out
 * pieces in until they settle into the collage; hovering one shows it in full colour.
 */
export default function Gallery() {
  const photos = useLensPhotos();
  const phone = useMedia(PHONE);
  const layout = phone ? "phone" : "desktop";
  const [open, setOpen] = useState(null);
  const pieceRefs = useRef([]);
  const [near, setNear] = useState(false);

  const pieces = useMemo(() => PIECES.map((piece, k) => {
    const photo = photos.length ? photos[PHOTO_FOR_PIECE[k] % photos.length] : null;
    const [left, top, width, height] = piece[layout];
    return {
      ...piece,
      photo,
      style: {
        left: `${left}%`,
        top: `${top}%`,
        width: `${width}%`,
        ...(height ? { height: `${height}%` } : { aspectRatio: "1" }),
        zIndex: 5 + k,
        "--riso-ink": `url(#riso-${piece.ink})`,
        "--riso-under": `var(--riso-${piece.under})`,
      },
    };
  }), [photos, layout]);

  // Writes styles straight to the elements, so scrolling never re-renders React.
  // Progress runs from the section's top entering the screen (0) to the end of
  // the pinned part (1), so the collage is already forming as it scrolls in.
  const update = useCallback((_, el) => {
    const travel = el.offsetHeight;
    const progress = clamp((window.innerHeight - el.getBoundingClientRect().top) / travel);
    pieceRefs.current.forEach((node, k) => {
      if (!node) return;
      const t = smooth(clamp((progress - 0.05 - k * 0.04) / 0.4));
      const [x, y, r] = PIECES[k].from;
      node.style.transform = `translate(${lerp(x, 0, t)}vw, ${lerp(y, 0, t)}vh) rotate(${lerp(r, PIECES[k].rot, t)}deg)`;
    });
    el.style.setProperty("--riso-decor", smooth(clamp((progress - 0.35) / 0.25)).toFixed(3));
  }, []);
  const section = useScrollProgress(update);

  // Start preparing photos when the section is about two screens away.
  useEffect(() => {
    const el = section.current;
    if (!el || near) return undefined;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "200% 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [section, near]);

  return (
    <section className={`hl-riso hl-riso--${layout}`} ref={section} aria-labelledby="lens-title">
      <DuotoneFilters />
      <div className="hl-riso__stage">
        <h2 className="hl-riso__title" id="lens-title">
          <span className="hl-riso__through">Through</span>
          <span className="hl-riso__mylens">My<br />lens</span>
        </h2>
        <p className="hl-riso__label hl-riso__label--issue hl-riso__decor">No. 01 — Things I notice</p>
        <p className="hl-riso__label hl-riso__label--colophon hl-riso__decor">
          {photos.length > 0 && `${photos.length} frames · `}shot on a phone<br />printed in blue, orange &amp; purple
        </p>
        <p className="hl-riso__note hl-riso__decor" aria-hidden="true">look at the light here ↖</p>
        {STARS[layout].map(([ink, left, top, size]) => <Star ink={ink} left={left} top={top} size={size} key={`${ink}${left}`} />)}

        {pieces.map((piece, k) => (
          <button
            type="button"
            className={`hl-riso__piece hl-riso__piece--${piece.shape}`}
            style={piece.style}
            ref={(node) => { pieceRefs.current[k] = node; }}
            onClick={() => piece.photo && setOpen({ src: piece.photo.large, caption: piece.photo.caption })}
            aria-label={piece.photo?.caption ? `Open ${piece.photo.caption}` : `Open photo ${k + 1}`}
            key={k}
          >
            <span className="hl-riso__under" />
            <RisoPhoto src={piece.photo?.src} ink={piece.ink} active={near} key={`${layout}-${piece.photo?.src}`} />
          </button>
        ))}

        {TAPE[layout].map(([left, top, rot]) => (
          <span className="hl-riso__tape hl-riso__decor" style={{ left: `${left}%`, top: `${top}%`, rotate: `${rot}deg` }} key={`${left}${top}`} />
        ))}
      </div>
      <Lightbox item={open} onClose={() => setOpen(null)} />
    </section>
  );
}
