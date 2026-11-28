import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { navLinks } from "../../data/home-content";
import PillButton from "../ui/pill-button";

/** Floating navigation. Hides while scrolling down, returns on scroll up. */
export default function HomeNav() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`hl-nav${hidden ? " hl-nav--hidden" : ""}`}>
      <nav className="hl-nav__bar" aria-label="Main">
        <Link to="/" aria-label="Home">
          <img className="hl-nav__logo" src="/images/creative.svg" alt="" />
        </Link>
        <ul className="hl-nav__links">
          {navLinks.slice(1).map((link) => (
            <li key={link.to}><NavLink to={link.to}>{link.label}</NavLink></li>
          ))}
        </ul>
      </nav>
      <PillButton label="Work with me" to="/connect" />
    </header>
  );
}
