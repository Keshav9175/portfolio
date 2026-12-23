import { FiAperture, FiBriefcase, FiFileText, FiFolder, FiImage, FiLayers, FiMessageSquare } from "react-icons/fi";

// Each part of the site the admin can change, with the colour it uses on the overview.
export const SECTIONS = [
  { path: "projects", label: "Projects", color: "var(--blue)", ink: "#fff", Icon: FiFolder, about: "Case studies on the Work page and in the home page slider." },
  { path: "graphics", label: "Graphics", color: "var(--purple)", ink: "#fff", Icon: FiImage, about: "Posters in the home page gallery." },
  { path: "lens", label: "Through my lens", color: "#0b0b0c", ink: "#fff", Icon: FiAperture, about: "Photos on the home page collage, printed in black and white; hovering shows colour." },
  { path: "testimonials", label: "Testimonials", color: "var(--orange)", ink: "#fff", Icon: FiMessageSquare, about: "Letters in the “Kind words” section of the home page." },
  { path: "clients", label: "Client logos", color: "var(--green)", ink: "#fff", Icon: FiBriefcase, about: "The “Brands I've worked with” strip on the Work page." },
  { path: "skill-icons", label: "Skill icons", color: "var(--lime)", ink: "#111", Icon: FiLayers, about: "Tool icons in the About section of the home page." },
  { path: "resume", label: "Resume", color: "var(--pink)", ink: "#fff", Icon: FiFileText, about: "The PDF that opens from “View resume” in the Hire me section of the Connect page." },
];

export const sectionFor = (path) => SECTIONS.find((s) => s.path === path);
