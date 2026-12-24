import type { Theme } from "../theme";
import { MoonIcon, SunIcon } from "./Icons";

interface Props {
  theme: Theme;
  onToggle: (origin: { x: number; y: number }) => void;
}

/** A light/dark switch. The thumb slides to the active mode. */
export function ThemeToggle({ theme, onToggle }: Props) {
  const isDark = theme === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="theme-switch"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        onToggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
    >
      <span className="theme-switch__icon theme-switch__icon--sun">
        <SunIcon size={14} />
      </span>
      <span className="theme-switch__icon theme-switch__icon--moon">
        <MoonIcon size={14} />
      </span>
      <span className="theme-switch__thumb" aria-hidden="true">
        {isDark ? <MoonIcon size={14} /> : <SunIcon size={14} />}
      </span>
    </button>
  );
}
