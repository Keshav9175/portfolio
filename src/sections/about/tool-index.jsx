import { useEffect, useRef } from "react";
import { TOOLS } from "./tools";

/* Tools I use, after two references the user picked: app icons floating around
   a centred statement, tied together by thin curved lines (a "chaotic
   workspace" hero). */

const tool = (name) => TOOLS.find((t) => t.name === name);

// Floating icons: centre position in % of the stage, size in px, tilt, and how
// strongly each one follows the pointer.
const FLOATING = [
  { name: "Figma", x: 7, y: 46, size: 78, tilt: -8, depth: 1.2 },
  { name: "Claude", x: 21, y: 14, size: 68, tilt: 7, depth: 0.8 },
  { name: "Sketch", x: 50, y: 10, size: 58, tilt: -5, depth: 0.5 },
  { name: "React", x: 80, y: 15, size: 72, tilt: 8, depth: 1 },
  { name: "Tailwind", x: 93, y: 56, size: 68, tilt: -6, depth: 1.3 },
  { name: "CSS", x: 20, y: 83, size: 62, tilt: 6, depth: 0.9 },
  { name: "HTML", x: 50, y: 89, size: 56, tilt: -4, depth: 0.6 },
  { name: "JavaScript", x: 79, y: 83, size: 64, tilt: -5, depth: 1.1 },
];

// Curves between neighbouring icons, in the stage's 0–100 space.
const LINES = [
  "M 10 40 Q 9 20 18 17",
  "M 83 21 Q 97 34 93 50",
  "M 75 84 Q 66 94 55 90",
  "M 17 79 Q 6 70 7 53",
];

const NOTES = [
  "Interfaces start in Figma and Sketch, from wireframe to prototype.",
  "Designs ship as code with HTML, CSS, JavaScript, React and Tailwind.",
  "Claude helps me think, write and build faster.",
];

function AppIcon({ item }) {
  const { Icon } = item;
  return (
    <span className={`hl-app${item.fill ? " is-fill" : ""}`} style={{ "--bg": item.bg, "--fg": item.fg }}>
      <Icon aria-hidden="true" />
    </span>
  );
}

export default function ToolIndex() {
  const stage = useRef(null);

  // Icons pop in and lines draw once the stage scrolls into view.
  useEffect(() => {
    const el = stage.current;
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.classList.add("is-in");
        watch.disconnect();
      }
    }, { threshold: 0.3 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // The icons drift a little towards the pointer, each by its own amount.
  const drift = (event) => {
    if (event.pointerType !== "mouse") return;
    const rect = stage.current.getBoundingClientRect();
    stage.current.style.setProperty("--mx", (((event.clientX - rect.left) / rect.width) * 2 - 1).toFixed(3));
    stage.current.style.setProperty("--my", (((event.clientY - rect.top) / rect.height) * 2 - 1).toFixed(3));
  };
  const settle = () => {
    stage.current.style.setProperty("--mx", "0");
    stage.current.style.setProperty("--my", "0");
  };

  return (
    <section className="hl-tools hl-wrap" aria-labelledby="tools-title">
      <div className="hl-tools__stage" ref={stage} onPointerMove={drift} onPointerLeave={settle}>
        <svg className="hl-tools__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="hl-tools-line" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#111" stopOpacity="0" />
              <stop offset="1" stopColor="#111" stopOpacity=".7" />
            </linearGradient>
          </defs>
          {LINES.map((d) => <path d={d} key={d} />)}
        </svg>

        <div className="hl-tools__floats" aria-hidden="true">
          {FLOATING.map((f, i) => {
            const item = tool(f.name);
            return (
              <span
                className="hl-tools__float"
                style={{ left: `${f.x}%`, top: `${f.y}%`, width: f.size, "--t": `${f.tilt}deg`, "--d": f.depth, "--i": i }}
                key={f.name}
              >
                <span className="hl-tools__bob">
                  <AppIcon item={item} />
                  <span className="hl-tools__tip">{item.name}</span>
                </span>
              </span>
            );
          })}
        </div>

        <div className="hl-tools__head">
          <h2 className="hl-title" id="tools-title">Tools I use</h2>
          <p>From the first idea to the shipped product.</p>
          <ul className="hl-tools__notes">
            {NOTES.map((note) => <li key={note}>{note}</li>)}
          </ul>
        </div>
      </div>

    </section>
  );
}
