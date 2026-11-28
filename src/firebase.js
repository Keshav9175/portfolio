import { initializeApp } from "firebase/app";

// The web config is public by design: access is controlled by firestore.rules
// and storage.rules, not by keeping these values secret.
const firebaseConfig = {
  apiKey: "AIzaSyDlDMMZ6TpmGCfkh02yDKfmiAzCrTDJi4o",
  authDomain: "portfolio-keshav-93f5b.firebaseapp.com",
  projectId: "portfolio-keshav-93f5b",
  storageBucket: "portfolio-keshav-93f5b.firebasestorage.app",
  messagingSenderId: "862556433704",
  appId: "1:862556433704:web:998906a5d41ff891f4b41d",
  measurementId: "G-546T35K75B",
};

/** The one Firebase app. The site and the admin panel each open their own
    database connection on it (data/db.js and admin/db.js). */
export const app = initializeApp(firebaseConfig);

/** Starts Google Analytics after the page has loaded and the browser is idle,
    so it never slows down the first view. */
export function startAnalytics() {
  const run = () =>
    import("firebase/analytics")
      .then(({ getAnalytics, isSupported }) => isSupported().then((ok) => ok && getAnalytics(app)))
      .catch(() => {});
  const later = () => (window.requestIdleCallback ? window.requestIdleCallback(run, { timeout: 4000 }) : setTimeout(run, 2000));
  if (document.readyState === "complete") later();
  else window.addEventListener("load", later, { once: true });
}
