import { useEffect, useRef, useState } from "react";
import { person } from "../../data/home-content";

/** The email address as a link, with a button that copies it. */
export default function CopyEmail({ className = "" }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  };

  return (
    <span className={`hl-copy ${className}`}>
      <a href={`mailto:${person.email}`}>{person.email}</a>
      <button type="button" onClick={copy} aria-label={copied ? "Email address copied" : "Copy email address"}>
        {copied ? "Copied" : "Copy"}
      </button>
    </span>
  );
}
