import { Link } from "react-router-dom";
import { navLinks, person, socialLinks } from "../../data/home-content";
import ParticleWord from "./particle-word";

export default function HomeFooter() {
  return (
    <footer className="hl-footer">
      <div className="hl-footer__top hl-wrap">
        <p className="hl-footer__ask">Have an idea?<br />Let's make it real.</p>
        <a className="hl-footer__mail" href={`mailto:${person.email}`}>{person.email}</a>
      </div>

      <div className="hl-wrap">
        <ParticleWord word="CREATIVE" />
        <p className="hl-footer__hint">Move through the letters. Click to blast them.</p>
      </div>

      <div className="hl-footer__bottom hl-wrap">
        <ul>
          {navLinks.map((link) => <li key={link.to}><Link to={link.to}>{link.label}</Link></li>)}
        </ul>
        <ul>
          {socialLinks.map((link) => (
            <li key={link.label}>
              <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
            </li>
          ))}
        </ul>
        <p>
          <a href={`tel:${person.phone.replaceAll("-", "")}`}>{person.phone}</a>
          <span>Designed and developed by {person.firstName}</span>
        </p>
      </div>
    </footer>
  );
}
