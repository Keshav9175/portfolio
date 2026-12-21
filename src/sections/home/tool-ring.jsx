import { SiClaude, SiFigma, SiReact, SiTailwindcss } from "react-icons/si";

/* The ring of words around the avatar in the home hero: each tool's name
   followed by that tool's icon, instead of a star between words.
   SVG text cannot hold images, so every name gets its own stretch of the
   circle (sized by its letter count) and each icon is placed by hand in the
   gap after its name, turned to sit upright along the curve. */

const TOOLS = [
  { name: "FIGMA", Icon: SiFigma, color: "#F24E1E" },
  { name: "CLAUDE CODE", Icon: SiClaude, color: "#D97757" },
  { name: "REACT", Icon: SiReact, color: "#149ECA" },
  { name: "TAILWIND", Icon: SiTailwindcss, color: "#06B6D4" },
];

export default function ToolRing({ id, radius, fontSize, letterSpacing = 0, iconSize, gap, className, fill }) {
  const c = 150;
  const circumference = 2 * Math.PI * radius;
  const slot = iconSize + gap * 2;
  const letters = TOOLS.reduce((n, t) => n + t.name.length, 0);
  const perLetter = (circumference - TOOLS.length * slot) / letters;
  // The path starts at the left of the circle and runs clockwise over the top,
  // so arc length s sits at angle 180° + s / r. Icons sit at the letters' middle height.
  const iconR = radius + fontSize * 0.36;

  let s = 0;
  const words = [];
  const icons = [];
  for (const { name, Icon, color } of TOOLS) {
    const len = name.length * perLetter;
    words.push(
      <text key={name} fontSize={fontSize} letterSpacing={letterSpacing} fontWeight="600" fill={fill}>
        <textPath href={`#${id}`} startOffset={s} textLength={len - letterSpacing} lengthAdjust="spacing">
          {name}
        </textPath>
      </text>,
    );
    const at = s + len + gap + iconSize / 2 - letterSpacing / 2;
    const angle = Math.PI + at / radius;
    const x = c + iconR * Math.cos(angle);
    const y = c + iconR * Math.sin(angle);
    icons.push(
      <g key={`${name}-icon`} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((angle * 180) / Math.PI + 90).toFixed(2)})`}>
        <Icon x={-iconSize / 2} y={-iconSize / 2} size={iconSize} color={color} aria-hidden="true" />
      </g>,
    );
    s += len + slot;
  }

  return (
    <svg viewBox="0 0 300 300" className={className} aria-hidden="true">
      <defs>
        <path id={id} d={`M ${c},${c} m -${radius},0 a ${radius},${radius} 0 1,1 ${radius * 2},0 a ${radius},${radius} 0 1,1 -${radius * 2},0`} />
      </defs>
      {words}
      {icons}
    </svg>
  );
}
