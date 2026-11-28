import {
  SiClaude,
  SiCss3,
  SiFigma,
  SiHtml5,
  SiJavascript,
  SiReact,
  SiSketch,
  SiTailwindcss,
} from "react-icons/si";

/* The UI/UX and development tools shown on the About page (editing and
   graphics apps are left out on purpose). Each is drawn as its app icon: "bg"
   is the tile, "fg" the logo; a lettered-square logo ("fill") covers the tile. */
export const TOOLS = [
  { name: "Claude", Icon: SiClaude, type: "AI", bg: "#d97757", fg: "#fff" },
  { name: "Figma", Icon: SiFigma, type: "Design", bg: "#1e1e1e", fg: "#fff" },
  { name: "Sketch", Icon: SiSketch, type: "Design", bg: "#fff", fg: "#f7b500" },
  { name: "HTML", Icon: SiHtml5, type: "Build", bg: "#e34f26", fg: "#fff" },
  { name: "CSS", Icon: SiCss3, type: "Build", bg: "#1572b6", fg: "#fff" },
  { name: "JavaScript", Icon: SiJavascript, type: "Build", bg: "#111", fg: "#f7df1e", fill: true },
  { name: "React", Icon: SiReact, type: "Build", bg: "#20232a", fg: "#61dafb" },
  { name: "Tailwind", Icon: SiTailwindcss, type: "Build", bg: "#0f172a", fg: "#38bdf8" },
];
