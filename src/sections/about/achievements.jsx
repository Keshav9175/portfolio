import { useEffect, useRef, useState } from "react";
import { aboutPage, services, yearsOfExperience } from "../../data/home-content";
import { useClients, useGameIcons } from "../../data/use-site-data";
import { TOOLS } from "./tools";

/** Picks a gaming icon by its file name, so the list order does not matter. */
const iconFor = (icons, word) =>
  icons.find((url) => decodeURIComponent(url.split("?")[0]).toLowerCase().includes(word.toLowerCase()));

/** Counts up from zero once the card scrolls into view. With a suffix ("+") it is not zero-padded. */
function Count({ to, suffix = "" }) {
  const node = useRef(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(to);
      return;
    }
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / 1100);
        setValue(Math.round(to * (1 - (1 - t) ** 3)));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    observer.observe(node.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);

  return <b ref={node}>{suffix ? `${value}${suffix}` : String(value).padStart(2, "0")}</b>;
}

/** Experience and counts from the portfolio, shown as unlocked achievements. */
export default function Achievements() {
  const icons = useGameIcons();
  const clients = useClients();

  const items = [
    { icon: "fighting", value: yearsOfExperience(), suffix: "+", label: "Years", note: "Of hands-on experience", color: "#111", ink: "#fff" },
    { icon: "chest", value: aboutPage.projects, suffix: "+", label: "Projects", note: "Designed and shipped", color: "#0a37ff", ink: "#fff" },
    { icon: "level", value: clients.length, label: "Brands", note: "Teamed up with", color: "#ff4820", ink: "#fff" },
    { icon: "keyboard", value: TOOLS.length, label: "Tools", note: "In my toolkit", color: "#c8f542", ink: "#111" },
    { icon: "gamepad", value: services.length, label: "Skills", note: "Ready to play", color: "#7a25f9", ink: "#fff" },
    { icon: "adventure", text: "India", label: "Home base", note: "Working with people anywhere", color: "#17a673", ink: "#fff" },
  ];

  return (
    <section className="hl-ach hl-wrap" aria-labelledby="ach-title">
      <div className="hl-heading">
        <h2 className="hl-title" id="ach-title">Achievements</h2>
        <p>Unlocked so far.</p>
      </div>
      <ul className="hl-ach__grid">
        {items.map((item) => {
          const src = iconFor(icons, item.icon);
          return (
            <li style={{ background: item.color, color: item.ink }} key={item.label}>
              <span className="hl-ach__badge">Unlocked</span>
              {src && <img loading="lazy" decoding="async" src={src} alt="" />}
              <p className={item.text ? "hl-ach__value hl-ach__value--text" : "hl-ach__value"}>{item.text ?? (item.value > 0 ? <Count to={item.value} suffix={item.suffix} /> : <b>—</b>)}</p>
              <p className="hl-ach__label">{item.label}</p>
              <p className="hl-ach__note">{item.note}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
