const STORAGE_KEY = "theme";

/** Runs before the first render, so the page never flashes the other theme. */
export function applyStoredTheme() {
  const stored = localStorage.getItem(STORAGE_KEY);
  const isDark = stored
    ? stored === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", isDark);
}

export function toggleTheme() {
  const isDark = document.documentElement.classList.toggle("dark");
  localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
}
