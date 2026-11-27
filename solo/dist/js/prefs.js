/* Shared, persisted preferences. Pure logic, no DOM —
   reusable as-is inside a Capacitor app (swap the storage adapter). */
const KEY = "solo.prefs";
export const defaults = {
  theme: "purple", mode: "manual", rotate: 45,
  master: true, music: false, musicVol: 35, sfx: true, sfxVol: 40,
  particles: 100, glow: 100, motion: 100, bgAnim: true, cursor: true, reduce: false,
};

const storage = {
  get() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } },
  set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode: ignore */ } },
};

let state = { ...defaults, ...storage.get() };
const subs = new Set();

export const prefs = {
  get: () => state,
  set(patch) { state = { ...state, ...patch }; storage.set(state); subs.forEach((f) => f(state, patch)); },
  reset() { state = { ...defaults }; storage.set(state); subs.forEach((f) => f(state, { reset: true })); },
  subscribe(f) { subs.add(f); return () => subs.delete(f); },
};

const mq = matchMedia("(prefers-reduced-motion: reduce)");
/* True if the OS asks for reduced motion OR the visitor enabled it in Settings. */
export const isReduced = () => mq.matches || prefs.get().reduce;
