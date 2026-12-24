import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

/** Must match the key used by the inline script in index.html. */
const STORAGE_KEY = "balai-theme";
const THEME_COLORS: Record<Theme, string> = { light: "#f8f6f0", dark: "#08110e" };

const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
};

/**
 * Light/dark theme. Follows the OS setting until the user picks a theme,
 * then remembers the choice. The initial theme is set before first paint by
 * the inline script in index.html, so there is no flash of the wrong theme.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    const current = document.documentElement.dataset.theme;
    if (current === "light" || current === "dark") return current;
    return storedTheme() ?? (darkQuery().matches ? "dark" : "light");
  });

  useEffect(() => applyTheme(theme), [theme]);

  // Keep following the OS while the user hasn't chosen a theme.
  useEffect(() => {
    const query = darkQuery();
    const onChange = (e: MediaQueryListEvent) => {
      if (!storedTheme()) setTheme(e.matches ? "dark" : "light");
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  /** Switch themes. `origin` is the point the circular reveal grows from. */
  const toggle = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: Theme = theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Storage can be unavailable (private mode); the theme still switches.
      }

      const commit = () => {
        applyTheme(next);
        setTheme(next);
      };

      const doc = document as ViewTransitionDocument;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!doc.startViewTransition || reduceMotion) {
        commit();
        return;
      }

      const x = origin?.x ?? window.innerWidth - 40;
      const y = origin?.y ?? 40;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      doc
        .startViewTransition(commit)
        .ready.then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: 500, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
          );
        })
        .catch(() => undefined);
    },
    [theme],
  );

  return { theme, toggle };
}
