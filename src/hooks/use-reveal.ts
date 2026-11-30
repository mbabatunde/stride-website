import { useEffect } from "react";

/**
 * Adds `data-visible` to every `[data-reveal]` element as it scrolls into view.
 * Content stays visible without JavaScript: the hidden state only applies under `.js`.
 */
export function useReveal() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.setAttribute("data-visible", ""));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-visible", "");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}
