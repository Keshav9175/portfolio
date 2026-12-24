// Text and links for the home page. Projects, posters and skill icons come from Firebase.
export const person = {
  firstName: "Keshav",
  lastName: "Divate",
  email: "keshavdivate86@gmail.com",
  phone: "+91-9175853875",
  location: "Pune, Maharashtra",
  // Put the PDF at public/resume.pdf.
  resume: "/resume.pdf",
};

// Contact form: the free access key from web3forms.com, which emails each
// message to you. It is safe to publish. While it is empty, the form opens the
// visitor's email app instead.
export const web3formsKey = "2098a4d5-72ef-42db-8d68-6695b94c3579";

export const navLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Project", to: "/project" },
  { label: "Connect", to: "/connect" },
];

export const socialLinks = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/keshav-divate-1baa55234/" },
  { label: "YouTube", href: "https://www.youtube.com/@Mr_kiki0" },
  { label: "Behance", href: "https://www.behance.net/divateramvadi" },
  { label: "Instagram", href: "https://www.instagram.com/keshav.divate1/" },
  { label: "Facebook", href: "https://www.facebook.com/Divatekeshav/" },
];

export const aboutMe = {
  hello: "I'm Keshav, a UI/UX designer and frontend developer.",
  // A getter, so the years are counted when the page shows it, not when this file loads.
  get text() {
    return `For ${yearsOfExperience()}+ years I've been creating clean, user-focused digital experiences. I blend creativity with function to design interfaces that look good and are easy to use, then bring them to life in code.`;
  },
  // Sticky notes on the desk, with their starting positions.
  notes: [
    { title: "I design with", items: ["Claude", "Figma", "Illustrator"], color: "#ffe45c", left: "77%", top: "7%", tilt: 5 },
    { title: "I build with", items: ["HTML and CSS", "JavaScript", "React"], color: "#ff9ec7", left: "74%", top: "38%", tilt: -6 },
  ],
};

// From the previous About page.
export const aboutPage = {
  intro: "Every screen should explain itself. I design products in Figma and build them in React, so what ships is what was designed. Lately that means healthcare software for clinics in the US: provider portals, patient portals and the admin tools behind them.",
  // The years-of-experience figure is counted from this month (first design role).
  careerStart: "2024-10-01",
  // Shown as "10+" in the About page's achievements.
  projects: 10,
  // The other two cells of the experience card (the first is the years). No company names.
  stats: [
    { value: "3 teams", label: "Intern to UI/UX designer" },
    { value: "Healthcare", label: "Current focus: US clinics" },
  ],
};

// The showreel, built and rendered in ../about-intro-video (Remotion, composition AboutFlow).
// Earlier versions (AboutStory, AboutIntro) are kept in ../about-intro-video/out; the first
// video is still in Firebase at project-images/video/aboutvideo.mp4.
export const aboutVideo = "/videos/about-flow.mp4";
// A frame from 0:37 (the striped heart, "made with care"), shown before the video plays.
export const aboutVideoPoster = "/videos/about-flow-poster.webp";

// The crystal head emoji that trail the cursor at the top of the About page.
// Kept in public/images/emotes so the page's opening loads without waiting on Firebase.
export const emotes = [
  "p1-08", "p1-nerd", "p2-sleep", "p2-star", "p3-laught-tears", "p4-in-love", "p6-anoyed",
  "p6-zipped", "p7-imp", "p8-mustache", "p8-disgusted", "p8-hat", "p8-shok",
].map((name) => `/images/emotes/${name}.webp`);

// Fallback only: the site reads client logos from Firestore (Admin > Client logos).
// These point at the same files in admin-uploads/clients/.
export const clients = [
  { name: "Creative", logo: "https://firebasestorage.googleapis.com/v0/b/portfolio-keshav-93f5b.firebasestorage.app/o/admin-uploads%2Fclients%2Fcreative.svg?alt=media&token=c4c57148-cbd5-491c-84ef-6f207cd9ea99" },
  { name: "EZmix", logo: "https://firebasestorage.googleapis.com/v0/b/portfolio-keshav-93f5b.firebasestorage.app/o/admin-uploads%2Fclients%2Fezmix.png?alt=media&token=20053a6d-4c16-4187-99fa-aaf0f3a2f02f" },
  { name: "Snakiy", logo: "https://firebasestorage.googleapis.com/v0/b/portfolio-keshav-93f5b.firebasestorage.app/o/admin-uploads%2Fclients%2Fsnakiy.png?alt=media&token=b456b146-1d97-4acc-9068-2aaad77c3787" },
  { name: "WeFlex", logo: "https://firebasestorage.googleapis.com/v0/b/portfolio-keshav-93f5b.firebasestorage.app/o/admin-uploads%2Fclients%2Fweflex.svg?alt=media&token=82d69f96-6337-4053-a373-702cc881bc6d" },
];

export const services = [
  { name: "UI UX Design", media: { image: "/images/services/ui.jpg", tint: "hue-rotate(35deg)" }, color: "#7a25f9", ink: "#fff", text: "Interfaces that are clear, good looking and easy to use.", items: ["Wireframes", "Prototypes", "Interface design"] },
  { name: "Web Development", media: { projects: "web|commerce" }, color: "#17171a", ink: "#fff", text: "Bringing designs to life in the browser.", items: ["HTML and CSS", "JavaScript", "React"] },
  { name: "Logo Design", media: { image: "/images/services/logo.jpg" }, color: "#ff4820", ink: "#fff", text: "Simple marks that give a brand a face people remember.", items: ["Logo", "Brand identity"] },
  { name: "Graphics Design", media: { image: "/images/services/graphics.jpg", tint: "hue-rotate(-34deg)" }, color: "#0a37ff", ink: "#fff", text: "Posters and social media artwork that stand out.", items: ["Posters", "Social media", "Illustration"] },
  { name: "Video Editing", media: { image: "/images/services/video.jpg" }, color: "#17a673", ink: "#fff", text: "Footage cut into a story that holds attention.", items: ["Editing", "Short videos"] },
  { name: "Motion Graphics", media: { image: "/images/services/motion.jpg" }, color: "#fe7524", ink: "#111", text: "Movement that explains ideas and adds energy.", items: ["Animation", "Animated graphics"] },
  { name: "Artificial Intelligence", media: { image: "/images/services/ai.jpg" }, color: "#e0218a", ink: "#fff", text: "Using AI tools to explore ideas and build faster.", items: ["Ideas", "Workflows"] },
];

export const testimonials = [
  {
    name: "Dipak Kumawat", role: "Developer",
    text: "Passionate UI/UX designer with a strong eye for detail and a deep understanding of user-centered design principles. Delivers clean, intuitive, and high-impact digital experiences.",
  },
  {
    name: "Krishna N", role: "Owner",
    text: "Highly creative and professional designer who consistently delivers visually appealing and functional interfaces. Strongly focused on brand consistency and user experience.",
  },
  {
    name: "Akshay C", role: "Developer",
    text: "A skilled UI/UX designer with excellent problem-solving abilities. Creates modern, user-friendly designs that balance aesthetics and usability effectively.",
  },
  {
    name: "Swapnil K", role: "Developer",
    text: "Consistently produces polished and thoughtful design solutions. Strong understanding of user flows, interaction design, and visual hierarchy across platforms.",
  },
];

/** Whole years since the first design role (at least 1), e.g. 2 for "2+". */
export function yearsOfExperience(start = aboutPage.careerStart) {
  const from = new Date(start);
  const now = new Date();
  const months = (now.getFullYear() - from.getFullYear()) * 12 + now.getMonth() - from.getMonth();
  return Math.max(1, Math.floor(months / 12));
}
