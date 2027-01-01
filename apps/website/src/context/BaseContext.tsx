"use client";

import { createContext, useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

type Theme = "light" | "dark";

// Missing from this TypeScript version's DOM types, and from older browsers
type ViewTransitionDocument = {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
};

interface BaseContextValueType {
  theme: Theme;
  toggleTheme: () => void;
}

export const BaseContext = createContext<BaseContextValueType>({
  theme: "light",
  toggleTheme: () => {},
});

interface BaseContextProviderProps {
  children: React.ReactNode;
}

const BaseContextProvider = ({ children }: BaseContextProviderProps) => {
  const [theme, setTheme] = useState<Theme>("light");

  // The theme last asked for, which a transition may not have applied yet
  const target = useRef<Theme>("light");

  const applyTheme = useCallback((next: Theme) => {
    target.current = next;
    document.documentElement.dataset.theme = next;
    setTheme(next);
  }, []);

  const toggleTheme = () => {
    const next = target.current === "light" ? "dark" : "light";
    target.current = next;
    localStorage.setItem("theme", next);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const page = document as ViewTransitionDocument;
    if (!page.startViewTransition || reducedMotion.matches) {
      applyTheme(next);
      return;
    }
    // The browser sweeps between the two themes using the styles in theme.css.
    // flushSync has the wave redrawn in its new colours before that starts.
    const transition = page.startViewTransition(() =>
      flushSync(() => applyTheme(target.current))
    );
    // Rejects when a quick second tap cuts the first one short, which is fine
    transition.ready.catch(() => {});
  };

  useEffect(() => {
    // The script in layout.tsx has already picked the theme by this point
    applyTheme(
      document.documentElement.dataset.theme === "dark" ? "dark" : "light"
    );

    // watch the user's OS theme for changes
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => applyTheme(mediaQuery.matches ? "dark" : "light");
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [applyTheme]);

  return (
    <BaseContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </BaseContext.Provider>
  );
};

export default BaseContextProvider;
