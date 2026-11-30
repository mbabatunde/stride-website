import { useSyncExternalStore } from "react";

/**
 * The site's light/dark theme. Light is the default; a visitor's choice is saved and applied
 * before first paint by the inline script in index.html (which sets <html data-theme>).
 * Every screenshot on the page follows it (see ScreenPicture and the .theme-* rules in index.css).
 */
export type Theme = "light" | "dark";

const STORAGE_KEY = "stride-theme";
const THEME_COLORS: Record<Theme, string> = { light: "#f3f1ec", dark: "#0c0d10" };
const listeners = new Set<() => void>();

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Private mode or storage disabled: the choice just won't persist.
  }
  listeners.forEach((l) => l());
}

/** Switch theme instantly. Transitions are suspended for that one frame, so nothing fades between themes. */
export function setTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.add("theme-changing");
  apply(theme);
  // Force the new styles to apply before transitions come back.
  void getComputedStyle(root).backgroundColor;
  requestAnimationFrame(() => root.classList.remove("theme-changing"));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The current theme. Prerendered HTML is light; the real value arrives right after hydration. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => "light");
}
