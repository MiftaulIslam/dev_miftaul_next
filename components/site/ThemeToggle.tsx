"use client";

import { Moon, Sun } from "lucide-react";

/** Shows the theme a click leads to. CSS picks the icon, so the server never has to guess the visitor's theme. */
export default function ThemeToggle({ className }: { className?: string }) {
  function toggle() {
    const root = document.documentElement;
    const systemDark = matchMedia("(prefers-color-scheme: dark)").matches;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : systemDark;
    const next = dark ? "light" : "dark";
    const apply = () => void (root.dataset.theme = next);
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(apply);
    else apply();
    try {
      localStorage.theme = next;
    } catch {
      // Storage is blocked: the choice lasts until the next full page load.
    }
  }

  return (
    <button type="button" onClick={toggle} aria-label="Switch between light and dark theme" className={className}>
      <Sun className="hidden size-[18px] dark:block" strokeWidth={1.75} aria-hidden />
      <Moon className="size-[18px] dark:hidden" strokeWidth={1.75} aria-hidden />
    </button>
  );
}
