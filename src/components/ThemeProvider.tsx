"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
});

const STORAGE_KEY = "ajk_sw_theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Theme | null;
      if (saved === "dark" || saved === "light") {
        setThemeState(saved);
        document.documentElement.classList.toggle("dark", saved === "dark");
      } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setThemeState("dark");
        document.documentElement.classList.add("dark");
      }
    } catch {
      // ignore storage errors
    }
    setMounted(true);
  }, []);

  const setTheme = (nextTheme: Theme) => {
    setThemeState(nextTheme);
    try {
      localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // ignore storage errors
    }
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: mounted ? theme : "light",
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeToggle({
  variant = "header",
  className = "",
}: {
  variant?: "header" | "surface";
  className?: string;
}) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  if (variant === "surface") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        title={isDark ? "روشن موڈ فعال کریں (Light Mode)" : "ڈارک موڈ فعال کریں (Dark Mode)"}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border-2 border-[#cfe8d6] dark:border-emerald-700/70 bg-[#f1f9f4] dark:bg-emerald-950/80 text-[#1e462b] dark:text-emerald-100 hover:bg-[#e1f2e7] dark:hover:bg-emerald-900/80 text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer ${className}`}
      >
        {isDark ? (
          <>
            <Sun className="w-4 h-4 text-amber-400 shrink-0" />
            <span>روشن موڈ</span>
          </>
        ) : (
          <>
            <Moon className="w-4 h-4 text-[#2d5f3e] shrink-0" />
            <span>ڈارک موڈ</span>
          </>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? "روشن موڈ فعال کریں (Light Mode)" : "ڈارک موڈ فعال کریں (Dark Mode)"}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-[#fcfbe9] shrink-0" />
          <span>روشن موڈ</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-[#fcfbe9] shrink-0" />
          <span>ڈارک موڈ</span>
        </>
      )}
    </button>
  );
}
