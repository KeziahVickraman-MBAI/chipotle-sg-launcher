/**
 * theme.ts — light/dark theme plumbing shared by layout.tsx and ThemeToggle.
 */

/** localStorage key that remembers the visitor's choice. */
export const THEME_KEY = "firstfold-theme";

/**
 * This script is inlined into <head> and runs BEFORE the page paints, so a
 * dark-mode visitor never sees a flash of the light theme. It:
 *   1. reads the saved choice ("light" | "dark"), if any
 *   2. otherwise follows the operating system setting
 *   3. adds or removes the `dark` class on <html>
 */
export const themeInitScript = `
(function () {
  try {
    var saved = localStorage.getItem("${THEME_KEY}");
    var dark = saved ? saved === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
  } catch (e) {}
})();
`;
