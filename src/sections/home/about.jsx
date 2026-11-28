import { useRef, useState } from "react";
import { SiClaude } from "react-icons/si";
import { aboutMe } from "../../data/home-content";
import IdBadge from "./id-badge";
import PillButton from "../../components/ui/pill-button";
import { useProjects, useSkillIcons } from "../../data/use-site-data";

/** Resting places for the tool stickers: [left %, top %, tilt in degrees]. */
const STICKERS = [
  [3, 73, -12], [11, 85, 8], [18, 71, 14], [26, 84, -7], [33, 72, 5],
  [41, 85, -15], [72, 68, 11], [66, 83, -6], [89, 59, 9], [91, 41, -10], [49, 72, 9],
];

/** Anything on the desk that can be picked up and moved. */
function Draggable({ className, style, tilt = 0, order, children }) {
  const node = useRef(null);
  const drag = useRef(null);

  const down = (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const el = node.current;
    el.setPointerCapture(event.pointerId);
    // The item being held goes on top of the pile.
    el.style.zIndex = String(++order.current);
    el.classList.add("hl-item--held");
    drag.current = { x: event.clientX, y: event.clientY, left: el.offsetLeft, top: el.offsetTop };
  };

  const move = (event) => {
    const d = drag.current;
    if (!d) return;
    const el = node.current;
    const desk = el.offsetParent;
    const left = Math.max(0, Math.min(desk.clientWidth - el.offsetWidth, d.left + event.clientX - d.x));
    const top = Math.max(0, Math.min(desk.clientHeight - el.offsetHeight, d.top + event.clientY - d.y));
    el.style.left = `${(left / desk.clientWidth) * 100}%`;
    el.style.top = `${(top / desk.clientHeight) * 100}%`;
    // Lean in the direction of travel.
    el.style.rotate = `${tilt + Math.max(-18, Math.min(18, event.movementX * 0.9))}deg`;
  };

  const up = () => {
    drag.current = null;
    node.current.classList.remove("hl-item--held");
    node.current.style.rotate = `${tilt}deg`;
  };

  return (
    <div
      className={`hl-item ${className}`}
      ref={node}
      style={{ ...style, rotate: `${tilt}deg` }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {children}
    </div>
  );
}

/** A designer's desk: a readable introduction surrounded by things to play with. */
export default function About() {
  const icons = useSkillIcons();
  const shot = useProjects()[0];
  const order = useRef(5);
  // Changing the key puts every item back in its starting place.
  const [layout, setLayout] = useState(0);

  return (
    <section className="hl-about hl-wrap" aria-labelledby="about-title">
      <div className="hl-heading">
        <h2 className="hl-title" id="about-title">About me</h2>
        <div className="hl-heading__side">
          <p>This is my desk. Move things around.</p>
          <button type="button" className="hl-ghost" onClick={() => setLayout((n) => n + 1)}>Tidy up</button>
        </div>
      </div>

      <div className="hl-desk">
        <div className="hl-paper">
          <span className="hl-tape" aria-hidden="true" />
          <p className="hl-paper__hello">{aboutMe.hello}</p>
          <p className="hl-paper__text">{aboutMe.text}</p>
          <PillButton label="More about me" to="/about" />
        </div>

        <IdBadge />

        <div className="hl-desk__items" key={layout}>
          {aboutMe.notes.map((note) => (
            <Draggable
              className="hl-note"
              style={{ left: note.left, top: note.top, background: note.color }}
              tilt={note.tilt}
              order={order}
              key={note.title}
            >
              <h3>{note.title}</h3>
              <ul>
                {note.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </Draggable>
          ))}

          {shot && (
            <Draggable className="hl-snap" style={{ left: "79%", top: "69%" }} tilt={7} order={order}>
              <img loading="lazy" decoding="async" src={shot.thumbnail} alt="" draggable={false} />
              <p>{shot.title}</p>
            </Draggable>
          )}

          {icons.length > 0 && (
            <Draggable className="hl-sticker hl-sticker--claude" style={{ left: `${STICKERS[0][0]}%`, top: `${STICKERS[0][1]}%` }} tilt={STICKERS[0][2]} order={order}>
              <SiClaude role="img" aria-label="Claude" />
            </Draggable>
          )}

          {icons.map((url, i) => {
            // The Claude sticker takes the first spot.
            const [left, top, tilt] = STICKERS[(i + 1) % STICKERS.length];
            return (
              <Draggable className="hl-sticker" style={{ left: `${left}%`, top: `${top}%` }} tilt={tilt} order={order} key={url}>
                <img loading="lazy" decoding="async" src={url} alt="" draggable={false} />
              </Draggable>
            );
          })}
        </div>
      </div>
    </section>
  );
}
