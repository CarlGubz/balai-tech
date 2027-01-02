import { useEffect, useState } from "react";
import type { Theme } from "../theme";
import { ArrowIcon } from "./Icons";
import { Mark, Wordmark } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "projects", label: "Work" },
  { id: "process", label: "Process" },
  { id: "clients", label: "Clients" },
];

interface Props {
  theme: Theme;
  onToggleTheme: (origin: { x: number; y: number }) => void;
  /** True once the page sections have rendered, so they can be observed. */
  ready: boolean;
}

export function Header({ theme, onToggleTheme, ready }: Props) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the nav link for the section in the middle of the viewport.
  useEffect(() => {
    if (!ready || !("IntersectionObserver" in window)) return;
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [ready]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`header${scrolled || open ? " header--scrolled" : ""}`}>
      <div className="container header__inner">
        <a href="#top" className="brand" aria-label="BALAI Tech home" onClick={close}>
          <Mark size={34} />
          <Wordmark />
        </a>

        <nav id="site-nav" className={`nav${open ? " nav--open" : ""}`} aria-label="Main">
          <ul className="nav__links">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  className={`nav__link${active === l.id ? " nav__link--active" : ""}`}
                  aria-current={active === l.id ? "true" : undefined}
                  onClick={close}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a href="#contact" className="btn btn--primary btn--small nav__cta" onClick={close}>
            Start a project <ArrowIcon size={16} />
          </a>
        </nav>

        <div className="header__actions">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <a href="#contact" className="btn btn--primary btn--small header__cta">
            Start a project <ArrowIcon size={16} />
          </a>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
