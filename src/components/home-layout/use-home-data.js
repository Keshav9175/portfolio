import { useEffect, useState } from "react";
import { collection, doc, getDoc, getDocs, orderBy, query } from "firebase/firestore";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { db } from "../../firebase";
import { clients as builtInClients, person, testimonials as builtInTestimonials } from "../../data/home-content";

/** Loads one piece of Firebase data. A failed request leaves the fallback in place. */
function useRemote(load, fallback) {
  const [value, setValue] = useState(fallback);

  useEffect(() => {
    let active = true;
    load()
      .then((result) => {
        if (!active) return;
        setValue(result);
        // New content changes the page height, which moves scroll trigger positions.
        requestAnimationFrame(() => ScrollTrigger.refresh());
      })
      .catch((error) => console.error("Error loading home page data:", error));
    return () => { active = false; };
  }, [load]);

  return value;
}

const NONE = [];

const loadProjects = async () =>
  (await getDocs(collection(db, "projects"))).docs.map((d) => ({ id: d.id, ...d.data() }));

const loadPosters = async () =>
  (await getDocs(query(collection(db, "graphics"), orderBy("order")))).docs
    .map((d) => d.data().imageUrl)
    .filter(Boolean);

const loadSkillIcons = async () => {
  const snap = await getDoc(doc(db, "icons", "b2Pl7McZvSffrLJKcXcX"));
  const icons = snap.data()?.skillicons;
  return Array.isArray(icons) ? icons : NONE;
};

// Managed in the admin panel. Until any are saved there, the built-in ones show.
const loadTestimonials = async () => {
  const list = (await getDocs(query(collection(db, "testimonials"), orderBy("order")))).docs
    .map((d) => d.data())
    .filter((t) => t.name && t.text);
  return list.length ? list : builtInTestimonials;
};

export const useProjects = () => useRemote(loadProjects, NONE);
export const useTestimonials = () => useRemote(loadTestimonials, builtInTestimonials);

// Managed in the admin panel. Until any are saved there, the built-in logos show.
const loadClients = async () => {
  const list = (await getDocs(query(collection(db, "clients"), orderBy("order")))).docs
    .map((d) => d.data())
    .filter((c) => c.name && c.logo);
  return list.length ? list : builtInClients;
};

export const useClients = () => useRemote(loadClients, builtInClients);

// "Through my lens" photos uploaded in the admin panel, in order. Empty means none yet.
const loadLensPhotos = async () =>
  (await getDocs(query(collection(db, "lens"), orderBy("order")))).docs
    .map((d) => d.data())
    .filter((p) => p.imageUrl)
    .map((p) => ({ src: p.imageUrl, large: p.imageUrl, caption: p.caption || "" }));

export const useLensPhotos = () => useRemote(loadLensPhotos, NONE);
export const usePosters = () => useRemote(loadPosters, NONE);
export const useSkillIcons = () => useRemote(loadSkillIcons, NONE);

// The 3D gaming icons used in the About page's achievements. (The crystal head
// emoji for the About page's opening are local files: emotes in data/home-content.js.)
const loadGameIcons = async () => {
  const images = (await getDoc(doc(db, "hover", "65hOn47nOBG6OubAzAfB"))).data()?.images;
  return Array.isArray(images) ? images : NONE;
};

/** The 3D gaming icon set. */
export const useGameIcons = () => useRemote(loadGameIcons, NONE);

// The resume uploaded in the admin panel. Until one is, the file in public/ is used.
const NO_RESUME = { url: person.resume, preview: "" };
const loadResume = async () => {
  const data = (await getDoc(doc(db, "settings", "resume"))).data();
  return { url: data?.url || person.resume, preview: data?.preview || "" };
};
/** The resume link, and a picture of its first page when the admin panel made one. */
export const useResume = () => useRemote(loadResume, NO_RESUME);
