import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

export const THEME_KEY = "briefready_theme";

function initialTheme(): Theme {
  if (typeof localStorage !== "undefined") {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  }
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

/** Applies the theme class to <html> and remembers the choice in this browser only. */
export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("dark-color-scheme", theme === "dark");
    root.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Storage blocked - the theme simply falls back to the system default next visit.
    }
  }, [theme]);

  return [theme, () => setTheme((current) => (current === "dark" ? "light" : "dark"))];
}

export function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  const isDark = theme === "dark";
  const label = isDark ? "Dark" : "Light";
  const tooltip = isDark ? "Current: Dark mode (click for Light)" : "Current: Light mode (click for Dark)";
  return (
    <button
      type="button"
      onClick={onToggle}
      title={tooltip}
      aria-label={tooltip}
      aria-pressed={isDark}
      className="masthead-link inline-flex items-center gap-2 px-2"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        {isDark ? (
          <path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" />
        ) : (
          <path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z" />
        )}
      </svg>
      {label}
    </button>
  );
}
