import { useCallback, useEffect, useState } from "react";

export type Theme = "plaster" | "graphite";

const KEY = "prideclub.landing.theme";

function initial(): Theme {
  if (typeof window === "undefined") return "plaster";

  const stored = window.localStorage.getItem(KEY);
  if (stored === "plaster" || stored === "graphite") return stored;

  /* Light first: the app is built for a phone in daylight, and the landing
     inherits that default. The system preference still wins when it is set. */
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "graphite" : "plaster";
}

/**
 * Page-level theme. One theme for the whole document, never per section: the
 * landing switches wholesale or not at all.
 */
export function useLandingTheme() {
  const [theme, setTheme] = useState<Theme>(initial);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(KEY, theme);

    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    meta?.setAttribute("content", theme === "graphite" ? "#171915" : "#ECEEE7");
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((prev) => (prev === "plaster" ? "graphite" : "plaster"));
  }, []);

  return { theme, toggle };
}
