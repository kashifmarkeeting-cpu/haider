/* Centralised theme config + switching + optional auto-rotation.
   CSS tokens live in styles.css (:root[data-theme]); `rgb` here mirrors them
   for canvas effects. Only colours/effects change — never layout or content. */
import { prefs } from "./prefs.js";

export const THEMES = {
  purple: { name: "ROYAL PURPLE", rgb: [168, 85, 247], meta: "#06020d" },
  blue:   { name: "CYBER BLUE",   rgb: [34, 211, 238], meta: "#040a1c" },
  red:    { name: "CINEMATIC RED", rgb: [239, 35, 60], meta: "#070203" },
  green:  { name: "MATRIX GREEN", rgb: [57, 255, 20],  meta: "#020603" },
};
export const ORDER = Object.keys(THEMES);

let timer = null;
const meta = document.querySelector('meta[name="theme-color"]');

export function applyTheme(id, { silent = false, auto = false } = {}) {
  if (!THEMES[id]) id = "purple";
  document.documentElement.dataset.theme = id;
  if (meta) meta.content = THEMES[id].meta;
  document.querySelectorAll("[data-theme-pick]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.themePick === id)));
  const label = document.getElementById("themeName");
  if (label) label.textContent = THEMES[id].name;
  window.dispatchEvent(new CustomEvent("themechange", { detail: { id, ...THEMES[id], silent, auto } }));
}

export function setTheme(id, opts) { prefs.set({ theme: id }); applyTheme(id, opts); }

function schedule() {
  clearTimeout(timer);
  const p = prefs.get();
  if (p.mode !== "auto" || document.hidden) return;
  timer = setTimeout(() => {
    const i = ORDER.indexOf(prefs.get().theme);
    setTheme(ORDER[(i + 1) % ORDER.length], { auto: true });
    schedule();
  }, p.rotate * 1000);
}

const syncMode = () => document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.mode === prefs.get().mode)));

/* Re-paint theme controls from saved prefs (used at start and after Reset). */
export function syncThemeUI() {
  const range = document.getElementById("rotateRange"), out = document.getElementById("rotateOut");
  range.value = prefs.get().rotate; out.textContent = prefs.get().rotate; syncMode();
  applyTheme(prefs.get().theme, { silent: true }); schedule();
}

export function initTheme() {
  const range = document.getElementById("rotateRange"), out = document.getElementById("rotateOut");
  syncThemeUI();
  document.querySelectorAll("[data-theme-pick]").forEach((b) => b.addEventListener("click", () => {
    setTheme(b.dataset.themePick);
    // Choosing a theme by hand locks it (manual mode), as requested.
    if (prefs.get().mode === "auto") { prefs.set({ mode: "manual" }); syncMode(); schedule(); }
  }));
  document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
    prefs.set({ mode: b.dataset.mode }); syncMode(); schedule();
  }));
  range.addEventListener("input", () => { out.textContent = range.value; prefs.set({ rotate: +range.value }); schedule(); });
  document.addEventListener("visibilitychange", schedule); // pause rotation in background tabs
}
