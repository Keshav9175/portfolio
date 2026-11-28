import React, { Suspense, lazy, useCallback, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Loader from "./components/loader/loader";
import DesktopOnly from "./components/layout/desktop-only";
import ErrorBoundary from "./components/layout/error-boundary";

// Lazy pages
const Home = lazy(() => import("./pages/home"));
const About = lazy(() => import("./pages/about"));
const Work = lazy(() => import("./pages/work"));
const Connect = lazy(() => import("./pages/connect"));
const CaseStudy = lazy(() => import("./pages/case-study"));
const NotFound = lazy(() => import("./pages/not-found"));
// Admin pages load separately, so visitors never download them.
const Login = lazy(() => import("./admin/login"));
const AdminPanel = lazy(() => import("./admin/admin-panel"));

// Immediate components
import HomeNav from "./components/layout/nav";
import HomeFooter from "./components/layout/footer";
import ScrollToTop from "./components/layout/scroll-to-top";

export default function App() {
  const { pathname } = useLocation();
  // `loading` keeps the loader mounted; `revealed` shows the page once the loader's
  // colour panels cover the screen, so the page is already there when they peel away.
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const reveal = useCallback(() => setRevealed(true), []);
  const done = useCallback(() => setLoading(false), []);

  // The admin pages skip the portfolio's loader, nav, footer and desktop-only notice.
  // Only /login and /admin (and pages under it); paths like /admin-login get the 404.
  const isAdmin = pathname === "/login" || pathname === "/login/" || pathname === "/admin" || pathname.startsWith("/admin/");
  if (isAdmin) {
    return (
      <Suspense fallback={null}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin/*" element={<AdminPanel />} />
          <Route path="*" element={<Login />} />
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
            {/* A new key per address clears a crash once the visitor moves on. */}
            <ErrorBoundary key={pathname}>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/project" element={<Work />} />
                  <Route path="/connect" element={<Connect />} />
                  <Route path="/single-project/:id" element={<CaseStudy />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </main>

          <HomeFooter />
        </div>
      </DesktopOnly>
    </>
  );
}
