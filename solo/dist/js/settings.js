/* Settings: effects controls, tab strip between panels, theme preview, reset. */
import { prefs, defaults } from "./prefs.js";
import { applyTheme, syncThemeUI } from "./theme.js";
import { syncAudioUI, sfx } from "./audio.js";
import { applyFxSettings } from "./fx.js";

const $ = (id) => document.getElementById(id);

const SLIDERS = [["fxParticles", "particles", "fxParticlesOut"], ["fxGlow", "glow", "fxGlowOut"], ["fxMotion", "motion", "fxMotionOut"]];
const SWITCHES = [["fxBg", "bgAnim"], ["fxCursor", "cursor"], ["fxReduce", "reduce"]];

function paint() {
  const p = prefs.get();
  SLIDERS.forEach(([id, key, out]) => { $(id).value = p[key]; $(out).textContent = p[key]; });
  SWITCHES.forEach(([id, key]) => $(id).setAttribute("aria-checked", String(!!p[key])));
  const coarse = matchMedia("(pointer: coarse)").matches || !matchMedia("(hover:hover)").matches;
  $("fxCursorRow").hidden = coarse; // cursor only exists on desktop
  const osReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  $("fxReduce").disabled = false;
  $("fxReduceNote").textContent = osReduced ? "Your device already requests reduced motion." : "";
}

export function initSettings() {
  SLIDERS.forEach(([id, key, out]) => $(id).addEventListener("input", (e) => { $(out).textContent = e.target.value; prefs.set({ [key]: +e.target.value }); applyFxSettings(); }));
  SWITCHES.forEach(([id, key]) => $(id).addEventListener("click", () => { prefs.set({ [key]: !prefs.get()[key] }); paint(); applyFxSettings(); sfx("toggle"); }));

  $("resetBtn").addEventListener("click", () => {
    prefs.reset(); syncThemeUI(); syncAudioUI(); paint(); applyFxSettings();
    const s = $("resetStatus"); s.textContent = "All settings restored to defaults."; setTimeout(() => (s.textContent = ""), 3000);
    sfx("notify");
  });

  /* Tab strip so Theme / Sound / Effects read as one settings panel */
  const tabs = [["themeBtn", "Theme"], ["soundBtn", "Sound"], ["fxBtn", "Effects"]];
  document.querySelectorAll(".panel").forEach((panel) => {
    const own = { themePanel: "themeBtn", soundPanel: "soundBtn", fxPanel: "fxBtn" }[panel.id];
    const nav = document.createElement("div"); nav.className = "tabs"; nav.setAttribute("aria-label", "Settings sections");
    tabs.forEach(([bid, label]) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = label;
      if (bid === own) b.setAttribute("aria-current", "true"); else b.addEventListener("click", () => $(bid).click());
      nav.append(b);
    });
    panel.querySelector("header").after(nav);
  });

  /* Theme preview: hovering/focusing a swatch shows it live; leaving restores the saved theme */
  const restore = () => applyTheme(prefs.get().theme, { silent: true });
  document.querySelectorAll("[data-theme-pick]").forEach((b) => {
    const show = () => applyTheme(b.dataset.themePick, { silent: true });
    b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") show(); });
    b.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") restore(); });
    b.addEventListener("focus", show); b.addEventListener("blur", restore);
  });
  paint(); applyFxSettings();
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", applyFxSettings);
}
