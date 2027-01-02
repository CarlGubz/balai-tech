import { useEffect } from "react";

/**
 * Fades in elements marked with `data-reveal` as they scroll into view.
 * Content is only hidden once this runs, so nothing disappears if
 * IntersectionObserver is missing or the user prefers reduced motion.
 */
export function useReveal(ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    root.classList.add("reveal-on");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ready]);
}
