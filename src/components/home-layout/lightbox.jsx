import { useEffect, useRef } from "react";

/** An enlarged picture. Closes on click or Escape. */
export default function Lightbox({ item, onClose }) {
  const dialog = useRef(null);

  useEffect(() => {
    if (item && !dialog.current.open) dialog.current.showModal();
  }, [item]);

  if (!item) return null;

  return (
    <dialog className="hl-lightbox" ref={dialog} onClose={onClose} onClick={() => dialog.current.close()}>
      <figure>
        {item.src
          ? <img src={item.src} alt={item.caption} />
          : <span className="hl-lightbox__empty" style={{ background: item.art }}>Add a photo</span>}
        <figcaption>{item.caption}</figcaption>
      </figure>
      <button type="button">Close</button>
    </dialog>
  );
}
