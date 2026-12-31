"use client";

import { createContext, useCallback, useEffect, useState } from "react";

type Theme = "light" | "dark";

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

  const applyTheme = useCallback((next: Theme) => {
    document.documentElement.dataset.theme = next;
    setTheme(next);
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    applyTheme(next);
    localStorage.setItem("theme", next);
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
