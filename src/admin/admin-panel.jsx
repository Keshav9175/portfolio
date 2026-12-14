import { useEffect, useRef } from "react";
import { Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { FiExternalLink, FiGrid, FiLogOut } from "react-icons/fi";
import { auth } from "./admin-firebase";
import { useAdmin } from "./use-admin";
import { useNoIndex } from "./use-no-index";
import { SECTIONS } from "./sections";
import { Skeleton, ToastProvider } from "./ui";
import Overview from "./overview";
import ProjectsManager from "./projects-manager";
import GraphicsManager from "./graphics-manager";
import LensManager from "./lens-manager";
import TestimonialsManager from "./testimonials-manager";
import ClientsManager from "./clients-manager";
import ImageListManager from "./image-list-manager";
import ResumeManager from "./resume-manager";
import "./admin.css";

const NAV = [{ path: "", label: "Overview", color: "#fff", Icon: FiGrid }, ...SECTIONS];

function Logo() {
  return (
    <span className="inline-flex h-10 items-center rounded-full bg-white px-4">
      <img src="/images/creative.svg" alt="Creative" className="h-[15px] w-auto" />
    </span>
  );
}

function SideNav() {
  return (
    <nav aria-label="Admin sections" className="grid gap-1">
      {NAV.map((item) => {
        const { path, label, Icon } = item;
        return (
          <NavLink
            key={label}
            to={`/admin/${path}`}
            end={path === ""}
            className={({ isActive }) => `group flex items-center gap-3 rounded-full px-4 py-2.5 text-[15px] transition-colors ${isActive ? "bg-white font-medium text-[var(--ink)]" : "text-white/70 hover:bg-white/10 hover:text-white"}`}
          >
            <Icon className="h-[18px] w-[18px] flex-none" aria-hidden="true" />
            <span className="flex-1">{label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

function TopNav() {
  const nav = useRef(null);
  const { pathname } = useLocation();
  // The bar scrolls sideways on phones: bring the open section's pill into view.
  useEffect(() => {
    const bar = nav.current;
    const active = bar?.querySelector('[aria-current="page"]');
    if (active) bar.scrollTo({ left: active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2, behavior: "smooth" });
  }, [pathname]);
  return (
    <nav ref={nav} aria-label="Admin sections" className="-mx-4 flex scroll-px-4 gap-2 overflow-x-auto px-4 pb-3">
      {NAV.map(({ path, label }) => (
        <NavLink
          key={label}
          to={`/admin/${path}`}
          end={path === ""}
          className={({ isActive }) => `flex h-11 flex-none items-center gap-2 rounded-full border px-4 text-sm transition-colors ${isActive ? "border-white bg-white font-medium text-[var(--ink)]" : "border-white/20 text-white/80"}`}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

function Checking() {
  return (
    <div className="adm flex min-h-screen">
      <div className="hidden w-[264px] bg-[var(--ink)] md:block" />
      <div className="flex-1 p-4 md:p-10" role="status" aria-label="Checking access">
        <Skeleton className="mb-4 h-10 w-64" />
        <Skeleton className="mb-10 h-5 w-96 max-w-full" />
        <Skeleton className="h-72 w-full rounded-[32px]" />
      </div>
    </div>
  );
}

export default function AdminPanel() {
  useNoIndex();
  const { status, user } = useAdmin();

  if (status === "signed-out") return <Navigate to="/login" replace />;
  if (status !== "admin") return <Checking />;

  const leave = () => signOut(auth);

  return (
    <ToastProvider>
      <div className="adm min-h-screen md:flex">
        <aside className="adm-dark sticky top-0 hidden h-screen w-[264px] flex-none flex-col bg-[var(--ink)] p-5 text-white md:flex">
          <div className="mb-8 px-1"><Logo /></div>
          <SideNav />
          <div className="mt-auto grid gap-1 border-t border-white/10 pt-4">
            <p className="truncate px-4 pb-2 text-xs text-white/50" title={user.email}>{user.email}</p>
            <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-full px-4 py-2.5 text-[15px] text-white/70 hover:bg-white/10 hover:text-white">
              <FiExternalLink className="h-[18px] w-[18px]" aria-hidden="true" /> View live site
            </a>
            <button type="button" onClick={leave} className="flex items-center gap-3 rounded-full px-4 py-2.5 text-left text-[15px] text-white/70 hover:bg-white/10 hover:text-white">
              <FiLogOut className="h-[18px] w-[18px]" aria-hidden="true" /> Sign out
            </button>
          </div>
        </aside>

        <header className="adm-dark sticky top-0 z-30 bg-[var(--ink)] px-4 pt-[max(12px,env(safe-area-inset-top))] text-white md:hidden">
          <div className="mb-2 flex items-center justify-between">
            <Logo />
            <div className="flex gap-1">
              <a href="/" target="_blank" rel="noreferrer" className="grid h-11 w-11 place-items-center rounded-full text-white/80 hover:bg-white/10" aria-label="View live site"><FiExternalLink aria-hidden="true" /></a>
              <button type="button" onClick={leave} className="grid h-11 w-11 place-items-center rounded-full text-white/80 hover:bg-white/10" aria-label="Sign out"><FiLogOut aria-hidden="true" /></button>
            </div>
          </div>
          <TopNav />
        </header>

        <main className="min-w-0 flex-1 px-4 py-7 md:px-10 md:py-10">
          <div className="mx-auto max-w-[1180px]">
            <Routes>
              <Route index element={<Overview />} />
              <Route path="projects/*" element={<ProjectsManager />} />
              <Route path="graphics" element={<GraphicsManager />} />
              <Route path="lens" element={<LensManager />} />
              <Route path="testimonials/*" element={<TestimonialsManager />} />
              <Route path="clients" element={<ClientsManager />} />
              <Route path="skill-icons" element={<ImageListManager section="skill-icons" collection="icons" docId="b2Pl7McZvSffrLJKcXcX" field="skillicons" folder="skill-icons" tile="icon" />} />
              <Route path="resume" element={<ResumeManager />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </ToastProvider>
  );
}
