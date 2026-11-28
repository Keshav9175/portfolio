import React, { Suspense, lazy, useCallback, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Loader from "./components/loader";
import DesktopOnly from "./components/desktop-only";

// Lazy pages
const Home = lazy(() => import("./pages/home"));
const About = lazy(() => import("./pages/about"));
const Projects = lazy(() => import("./pages/project"));
const Connect = lazy(() => import("./pages/connect"));
const SingleProject = lazy(() => import("./components/projects/single-project"));
const NotFound = lazy(() => import("./pages/not-found"));
// Admin pages load separately, so visitors never download them.
const Login = lazy(() => import("./admin/login"));
const AdminPanel = lazy(() => import("./admin/admin-panel"));

// Immediate components
import HomeNav from "./components/home-layout/nav";
import HomeFooter from "./components/home-layout/footer";
import ScrollToTop from "./scroll-to-top";

export default function App() {
  const { pathname } = useLocation();
  // `loading` keeps the loader mounted; `revealed` shows the page once the loader's
  // colour panels cover the screen, so the page is already there when they peel away.
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const reveal = useCallback(() => setRevealed(true), []);
  const done = useCallback(() => setLoading(false), []);

  // The admin pages skip the portfolio's loader, nav, footer and desktop-only notice.
  if (pathname === "/login" || pathname.startsWith("/admin")) {
    return (
      <Suspense fallback={null}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin/*" element={<AdminPanel />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <>
      {loading && <Loader onReveal={reveal} onComplete={done} />}

      <DesktopOnly>
        <div
          className={`min-h-screen flex flex-col bg-white text-black ${revealed ? "opacity-100" : "opacity-0"}`}
        >
          <ScrollToTop />
          <HomeNav />

          <main className="flex-1">
            <Suspense fallback={null}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/project" element={<Projects />} />
                <Route path="/connect" element={<Connect />} />
                <Route path="/single-project/:id" element={<SingleProject />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>

          <HomeFooter />
        </div>
      </DesktopOnly>
    </>
  );
}
