/* SOLO sound engine — 100% synthesized with the Web Audio API.
   Original, royalty-free by construction (no audio files).
   - Music and UI sounds have independent switches + volumes.
   - Nothing is created or played before a user gesture.
   - A compressor/limiter and throttling prevent loud or overlapping effects. */
import { prefs } from "./prefs.js";

let ctx, comp, musicBus, sfxBus, reverb, padFilter;
let musicRunning = false, chordTimer = null, pluckTimer = null, padVoices = [], chordIdx = 0;
let lastAny = 0, active = 0;
const lastByType = {};
const MAX_VOICES = 6;

const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
/* Am9 → Fmaj7 → Cmaj7 → G6  (MIDI notes), soft & spacious */
const CHORDS = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [48, 55, 59, 64, 67], [55, 59, 62, 64, 71]];
const PENTA = [69, 72, 74, 76, 79, 81, 84];

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.ratio.value = 8; comp.attack.value = 0.005; comp.release.value = 0.25;
    const master = ctx.createGain(); master.gain.value = 0.9;
    musicBus = ctx.createGain(); sfxBus = ctx.createGain();
    musicBus.gain.value = 0;
    sfxBus.gain.value = (prefs.get().sfxVol / 100) * 0.6;
    musicBus.connect(comp); sfxBus.connect(comp); comp.connect(master); master.connect(ctx.destination);
    reverb = ctx.createConvolver(); reverb.buffer = impulse(3.2, 2.4);
    const wet = ctx.createGain(); wet.gain.value = 0.55; reverb.connect(wet); wet.connect(musicBus);
  }
  if (ctx.state === "suspended") ctx.resume();
  return true;
}

function impulse(seconds, decay) {
  const len = ctx.sampleRate * seconds, b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
  return b;
}

/* ---------- Music ---------- */
function playChord() {
  const now = ctx.currentTime, notes = CHORDS[chordIdx++ % CHORDS.length], len = 12;
  notes.forEach((m, i) => {
    [["sine", 0], ["triangle", 6]].forEach(([type, detune]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = hz(m); o.detune.value = detune + (Math.random() - .5) * 6;
      const peak = type === "sine" ? 0.05 : 0.018;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(peak / (1 + i * 0.12), now + 4);
      g.gain.setValueAtTime(peak / (1 + i * 0.12), now + len - 4);
      g.gain.linearRampToValueAtTime(0, now + len + 3);
      o.connect(g); g.connect(padFilter); o.start(now); o.stop(now + len + 3.2);
      padVoices.push(o); o.onended = () => { padVoices = padVoices.filter((x) => x !== o); try { g.disconnect(); } catch {} };
    });
  });
}

function pluck() {
  if (!musicRunning || document.hidden) return;
  const m = PENTA[Math.floor(Math.random() * PENTA.length)], now = ctx.currentTime;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = "sine"; o.frequency.value = hz(m);
  g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.035, now + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);
  o.connect(g); g.connect(reverb); g.connect(musicBus); o.start(now); o.stop(now + 3.6);
  o.onended = () => { try { g.disconnect(); } catch {} };
}

export function startMusic() {
  if (!ensure() || musicRunning) return;
  musicRunning = true;
  padFilter = ctx.createBiquadFilter(); padFilter.type = "lowpass"; padFilter.frequency.value = 900; padFilter.Q.value = 0.5;
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.05; lg.gain.value = 350;
  lfo.connect(lg); lg.connect(padFilter.frequency); lfo.start();
  padFilter._lfo = lfo;
  padFilter.connect(musicBus); padFilter.connect(reverb);
  musicBus.gain.cancelScheduledValues(ctx.currentTime);
  musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
  musicBus.gain.linearRampToValueAtTime(volCurve(prefs.get().musicVol), ctx.currentTime + 3);
  chordIdx = 0; playChord();
  chordTimer = setInterval(() => { if (!document.hidden) playChord(); }, 9000);
  const loop = () => { pluck(); pluckTimer = setTimeout(loop, 2500 + Math.random() * 4500); };
  pluckTimer = setTimeout(loop, 3000);
}

export function stopMusic() {
  if (!musicRunning) return;
  musicRunning = false;
  clearInterval(chordTimer); clearTimeout(pluckTimer);
  const t = ctx.currentTime, f = padFilter;
  musicBus.gain.cancelScheduledValues(t); musicBus.gain.setValueAtTime(musicBus.gain.value, t); musicBus.gain.linearRampToValueAtTime(0, t + 1.2);
  setTimeout(() => { padVoices.forEach((o) => { try { o.stop(); } catch {} }); padVoices = []; try { f._lfo.stop(); f.disconnect(); } catch {} }, 1400);
}

const volCurve = (v) => Math.pow(v / 100, 1.6) * 0.9;
export function setMusicVolume(v) { if (ctx && musicRunning) musicBus.gain.setTargetAtTime(volCurve(v), ctx.currentTime, 0.1); }
export function setSfxVolume(v) { if (ctx) sfxBus.gain.setTargetAtTime((v / 100) * 0.6, ctx.currentTime, 0.05); }

/* ---------- UI sound effects ---------- */
const FX = {
  click:  [[880, 0, .06, "sine", .5], [1320, .03, .07, "sine", .25]],
  nav:    [[520, 0, .05, "triangle", .4]],
  open:   [[440, 0, .09, "sine", .4], [660, .06, .12, "sine", .35]],
  close:  [[660, 0, .09, "sine", .35], [440, .06, .12, "sine", .3]],
  theme:  [[523, 0, .14, "sine", .4], [659, .07, .14, "sine", .35], [784, .14, .22, "sine", .3]],
  success:[[523, 0, .16, "triangle", .4], [659, .1, .16, "triangle", .4], [784, .2, .16, "triangle", .4], [1047, .3, .35, "sine", .35]],
  error:  [[220, 0, .16, "triangle", .45], [165, .12, .24, "triangle", .45]],
  toggle: [[740, 0, .07, "sine", .4]],
  notify: [[988, 0, .1, "sine", .35], [1319, .09, .18, "sine", .3]],
};

export function sfx(type) {
  const p = prefs.get();
  if (!p.master || !p.sfx || !ctx || ctx.state !== "running" || !FX[type]) return; // never before first gesture
  const now = performance.now();
  if (now - lastAny < 45 || now - (lastByType[type] || 0) < 110 || active >= MAX_VOICES) return;
  lastAny = lastByType[type] = now;
  const t0 = ctx.currentTime;
  FX[type].forEach(([f, at, dur, wave, amp]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = wave; o.frequency.value = f;
    g.gain.setValueAtTime(0, t0 + at);
    g.gain.linearRampToValueAtTime(amp * 0.5, t0 + at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
    o.connect(g); g.connect(sfxBus); o.start(t0 + at); o.stop(t0 + at + dur + 0.02);
    active++; o.onended = () => { active--; try { g.disconnect(); } catch {} };
  });
}

/* Unlock the context on the first real user gesture (never autoplays audible sound). */
export function unlockOnGesture() {
  const go = () => { ensure(); ["pointerdown", "keydown", "touchstart"].forEach((e) => removeEventListener(e, go, true)); };
  ["pointerdown", "keydown", "touchstart"].forEach((e) => addEventListener(e, go, { capture: true, passive: true }));
}

let syncRef = () => {};
/* Re-paint sound controls from saved prefs (start-up and Reset). */
export function syncAudioUI() { syncRef(); }

export function initAudio() {
  const $ = (id) => document.getElementById(id);
  const aSw = $("masterSwitch"), mSw = $("musicSwitch"), sSw = $("sfxSwitch"), mv = $("musicVol"), sv = $("sfxVol"), btn = $("soundBtn");
  const p = prefs.get();
  const paint = () => {
    const q = prefs.get();
    aSw.setAttribute("aria-checked", String(q.master));
    mSw.setAttribute("aria-checked", String(q.music)); sSw.setAttribute("aria-checked", String(q.sfx));
    $("soundPanel").classList.toggle("is-muted", !q.master);
    btn.classList.toggle("off", !q.master || (!q.music && !q.sfx));
    btn.setAttribute("aria-label", q.master ? `Sound settings — music ${q.music ? "on" : "off"}, effects ${q.sfx ? "on" : "off"}` : "Sound settings — sound off");
  };
  syncRef = () => { const q = prefs.get(); mv.value = q.musicVol; sv.value = q.sfxVol; $("musicOut").textContent = q.musicVol; $("sfxOut").textContent = q.sfxVol; paint();
    if (q.master && q.music && ctx && ctx.state === "running") startMusic(); else stopMusic(); setSfxVolume(q.sfxVol); setMusicVolume(q.musicVol); };
  mv.value = p.musicVol; sv.value = p.sfxVol; $("musicOut").textContent = p.musicVol; $("sfxOut").textContent = p.sfxVol; paint();
  unlockOnGesture();

  aSw.addEventListener("click", () => {
    const on = !prefs.get().master; prefs.set({ master: on }); paint();
    if (on) { ensure(); if (prefs.get().music) startMusic(); sfx("toggle"); } else stopMusic();
  });
  mSw.addEventListener("click", () => {
    const on = !prefs.get().music; prefs.set(on ? { music: true, master: true } : { music: false }); paint();
    if (on) startMusic(); else stopMusic();
    sfx("toggle");
  });
  sSw.addEventListener("click", () => { const on = !prefs.get().sfx; prefs.set(on ? { sfx: true, master: true } : { sfx: false }); paint(); if (on) { ensure(); sfx("toggle"); } });
  mv.addEventListener("input", () => { $("musicOut").textContent = mv.value; prefs.set({ musicVol: +mv.value }); setMusicVolume(+mv.value); });
  sv.addEventListener("input", () => { $("sfxOut").textContent = sv.value; prefs.set({ sfxVol: +sv.value }); setSfxVolume(+sv.value); });
  sv.addEventListener("change", () => sfx("click"));

  /* If music was ON last visit we still wait for the first gesture, then resume. */
  if (p.music) {
    const resume = () => { if (prefs.get().music && prefs.get().master) startMusic(); ["pointerdown", "keydown", "touchstart"].forEach((e) => removeEventListener(e, resume, true)); };
    ["pointerdown", "keydown", "touchstart"].forEach((e) => addEventListener(e, resume, { capture: true, passive: true }));
  }
  document.addEventListener("visibilitychange", () => { if (!ctx) return; document.hidden ? ctx.suspend() : (prefs.get().master && (prefs.get().music || prefs.get().sfx)) && ctx.resume(); });

  /* Delegated UI sounds for anything marked data-sfx */
  document.addEventListener("click", (e) => { const t = e.target.closest("[data-sfx]"); if (t) return sfx(t.dataset.sfx); if (e.target.closest(".btn,.icon-btn,.switch,.themes button,.mode button,.tabs button")) sfx("click"); });
  window.addEventListener("themechange", (e) => { if (!e.detail.silent && !e.detail.auto) sfx("theme"); });
}
