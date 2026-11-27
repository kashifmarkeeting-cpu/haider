/* Visual effects: background canvas, hero particles + scroll dissolve, cursor,
   parallax, 3D buttons, magnetic hover, card tilt, click pulse.
   Everything pauses when the tab is hidden or off-screen, scales down on weak
   devices, honours the in-app Settings (particles / glow / motion / reduced
   motion / background / cursor) live, and cleans up its listeners. */
import { THEMES } from "./theme.js";
import { prefs, isReduced } from "./prefs.js";

const coarse = matchMedia("(pointer: coarse)").matches;
export const lowPower = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
const tier = lowPower ? 0.35 : coarse ? 0.6 : 1;
const dprCap = lowPower ? 1 : 1.5;
const motion = () => (isReduced() ? 0 : prefs.get().motion / 100);   // 0..1 multiplier for movement
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

let color = [...THEMES[prefs.get().theme].rgb];
let target = [...color];
window.addEventListener("themechange", (e) => { target = [...e.detail.rgb]; });
const stepColor = () => { for (let i = 0; i < 3; i++) color[i] += (target[i] - color[i]) * 0.05; };
const rgba = (a) => `rgba(${color[0] | 0},${color[1] | 0},${color[2] | 0},${a})`;
const debounce = (fn, ms = 150) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

/* Run a loop only while visible + on-screen */
function loop(el, tick) {
  let raf = 0, onScreen = true, last = 0;
  const frame = (t) => { raf = 0; if (!onScreen || document.hidden) return; if (t - last > (lowPower ? 50 : 16)) { tick(t, (t - last) / 16.7); last = t; } raf = requestAnimationFrame(frame); };
  const kick = () => { if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; kick(); });
  io.observe(el);
  document.addEventListener("visibilitychange", kick);
  kick();
  return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", kick); };
}

function fit(cv) {
  const dpr = Math.min(devicePixelRatio || 1, dprCap), r = cv.getBoundingClientRect();
  cv.width = Math.max(1, r.width * dpr | 0); cv.height = Math.max(1, r.height * dpr | 0);
  const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); return { c, w: r.width, h: r.height };
}

/* ---------- Apply visual settings (glow / background / cursor / reduced motion) ---------- */
export function applyFxSettings() {
  const p = prefs.get(), b = document.body, root = document.documentElement;
  root.style.setProperty("--gk", String(p.glow / 100));
  b.classList.toggle("reduce", isReduced());
  b.classList.toggle("nobg", !p.bgAnim);
  b.classList.toggle("lowfx", lowPower || p.particles < 25);
  const cur = document.getElementById("cursor");
  const hasCursor = !coarse && matchMedia("(hover:hover)").matches && p.cursor;
  b.classList.toggle("has-cursor", hasCursor);
  if (cur) cur.style.display = hasCursor ? "" : "none";
}

/* ---------- Page background: theme-aware layers ---------- */
export function initBackground() {
  const cv = document.getElementById("bg");
  let { c, w, h } = fit(cv);
  let parts = [], cols = [], mouse = { x: -999, y: -999 }, blank = false;
  const GLYPHS = "01アイウエオカキクケコ{}<>/=+*#$%".split("");
  const weights = { purple: 0, blue: 0, red: 0, green: 0 };

  const seed = () => {
    const n = Math.round(Math.min(110, (w * h) / 14000) * tier);
    parts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.8 + .4, vx: (Math.random() - .5) * .25, vy: -(Math.random() * .35 + .08), p: Math.random() * 6.28 }));
    cols = Array.from({ length: Math.ceil(w / 22) }, () => ({ y: Math.random() * h, s: Math.random() * 1.6 + .8 }));
  };
  seed();
  const onResize = debounce(() => { ({ c, w, h } = fit(cv)); seed(); });
  addEventListener("resize", onResize);
  const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
  if (!coarse) addEventListener("pointermove", onMove, { passive: true });
  let scanY = 0;

  function draw(t) {
    const p = prefs.get();
    if (isReduced() || !p.bgAnim) { if (!blank) { c.clearRect(0, 0, w, h); blank = true; } return; }
    blank = false;
    const m = motion(), pk = p.particles / 100;
    const id = document.documentElement.dataset.theme;
    for (const k in weights) weights[k] += ((k === id ? 1 : 0) - weights[k]) * 0.04;
    stepColor();
    c.clearRect(0, 0, w, h);

    if (weights.green > 0.03 && pk > 0) {            // Matrix glyph rain
      c.font = "14px ui-monospace,monospace"; c.textBaseline = "top";
      cols.forEach((col, i) => {
        col.y += col.s * 1.2 * m; if (col.y > h + 100) col.y = -Math.random() * 300;
        for (let k = 0; k < 7; k++) { c.fillStyle = rgba((1 - k / 7) * 0.32 * weights.green * pk); c.fillText(GLYPHS[(i * 7 + k + (col.y / 22 | 0)) % GLYPHS.length], i * 22, col.y - k * 18); }
      });
    }
    if (weights.blue > 0.03) {                       // Scanning line
      scanY = (scanY + 1.4 * m) % (h + 160);
      const g = c.createLinearGradient(0, scanY - 160, 0, scanY);
      g.addColorStop(0, rgba(0)); g.addColorStop(1, rgba(0.14 * weights.blue));
      c.fillStyle = g; c.fillRect(0, scanY - 160, w, 160);
      c.fillStyle = rgba(0.5 * weights.blue); c.fillRect(0, scanY, w, 1);
    }
    const rise = (1 + weights.red * 1.4 - weights.blue * .3) * m;   // dust / sparks / embers
    const count = Math.round(parts.length * pk);
    for (let i = 0; i < count; i++) {
      const q = parts[i];
      q.x += (q.vx + Math.sin(t / 1800 + q.p) * .15) * m; q.y += q.vy * rise;
      const dx = q.x - mouse.x, dy = q.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 14000) { const f = (1 - d2 / 14000) * .8; q.x += dx * f * .02 * m; q.y += dy * f * .02 * m; }
      if (q.y < -10) { q.y = h + 10; q.x = Math.random() * w; } if (q.x < -10) q.x = w + 10; if (q.x > w + 10) q.x = -10;
      const a = 0.25 + Math.sin(t / 900 + q.p) * .2 + .2;
      c.beginPath(); c.fillStyle = rgba(Math.max(0, a)); c.arc(q.x, q.y, q.r * (1 + weights.red * .6), 0, 6.283); c.fill();
    }
  }
  const stop = loop(cv, draw);
  return () => { stop(); removeEventListener("resize", onResize); removeEventListener("pointermove", onMove); };
}

/* ---------- Hero: particles, base sparks, scroll dissolve, parallax ---------- */
export function initHero() {
  const stage = document.getElementById("stage"), cv = document.getElementById("heroFx"), portrait = document.getElementById("portrait");
  const hero = document.getElementById("home"), coords = document.getElementById("coords");
  let { c, w, h } = fit(cv);
  let ps = [], dust = [], dis = 0;
  const N = Math.round(34 * tier);
  const seed = () => { ps = Array.from({ length: N }, () => ({ a: Math.random() * 6.283, r: .35 + Math.random() * .25, s: (Math.random() - .5) * .004, z: Math.random() * 2 + .6, y: Math.random() })); };
  seed();
  const onResize = debounce(() => { ({ c, w, h } = fit(cv)); });
  addEventListener("resize", onResize);

  const draw = (t) => {
    c.clearRect(0, 0, w, h);
    if (isReduced()) return;
    const m = motion(), pk = prefs.get().particles / 100;
    const count = Math.round(ps.length * pk);
    for (let i = 0; i < count; i++) {                     // orbiting particles around the subject
      const p = ps[i];
      p.a += p.s * m; p.y -= 0.0007 * p.z * m; if (p.y < -.1) p.y = 1.05;
      const x = w / 2 + Math.cos(p.a) * w * p.r, y = p.y * h;
      c.beginPath(); c.fillStyle = rgba(.55 + Math.sin(t / 600 + p.a) * .3); c.shadowColor = rgba(1); c.shadowBlur = 8;
      c.arc(x, y, p.z, 0, 6.283); c.fill();
    }
    // Soft sparks lifting off the faded base; more of them as the page is scrolled (dissolve)
    const cr = cv.getBoundingClientRect(), pr = portrait.getBoundingClientRect();
    const bx = pr.left - cr.left, by = pr.bottom - cr.top, bw = pr.width;
    const rate = (0.25 + dis * 1.6) * pk * (lowPower ? .5 : 1) * m;
    if (dust.length < 90 && Math.random() < rate) dust.push({ x: bx + bw * (.12 + Math.random() * .76), y: by - pr.height * (.02 + Math.random() * .22), vx: (Math.random() - .5) * .5, vy: -(.3 + Math.random() * .9), life: 1, z: .6 + Math.random() * 1.8 });
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i]; d.x += d.vx + Math.sin(t / 500 + i) * .2; d.y += d.vy * m; d.life -= .012;
      if (d.life <= 0) { dust.splice(i, 1); continue; }
      c.beginPath(); c.fillStyle = rgba(d.life * .8); c.shadowColor = rgba(1); c.shadowBlur = 10; c.arc(d.x, d.y, d.z, 0, 6.283); c.fill();
    }
    c.shadowBlur = 0;
  };
  const stop = loop(stage, draw);

  /* Scroll dissolve: portrait bottom melts further into the page as you scroll */
  let sraf = 0;
  const onScroll = () => {
    if (sraf) return;
    sraf = requestAnimationFrame(() => {
      sraf = 0; const r = hero.getBoundingClientRect();
      dis = isReduced() ? 0 : clamp(-r.top / (r.height * .7));
      portrait.style.setProperty("--dis", dis.toFixed(3));
      stage.style.setProperty("--dis", dis.toFixed(3));
      hero.style.setProperty("--dis", dis.toFixed(3));
    });
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Pointer parallax (rAF-throttled)
  let raf = 0, px = 0, py = 0;
  const apply = () => {
    raf = 0; const m = motion();
    portrait.style.setProperty("--tx", `${px * 14 * m}px`); portrait.style.setProperty("--ty", `${py * 10 * m}px`);
    hero.style.setProperty("--px", `${px * -26 * m}px`); hero.style.setProperty("--py", `${py * -14 * m}px`);
  };
  const onMove = (e) => {
    const r = hero.getBoundingClientRect();
    px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5;
    const pr = portrait.getBoundingClientRect();
    portrait.style.setProperty("--lx", `${((e.clientX - pr.left) / pr.width) * 100}%`);
    portrait.style.setProperty("--ly", `${((e.clientY - pr.top) / pr.height) * 100}%`);
    if (coords) coords.textContent = `X ${String(e.clientX | 0).padStart(4, "0")} · Y ${String(e.clientY | 0).padStart(4, "0")}`;
    if (!raf) raf = requestAnimationFrame(apply);
  };
  if (!coarse) hero.addEventListener("pointermove", onMove, { passive: true });
  hero.addEventListener("pointerleave", () => { px = py = 0; if (!raf) raf = requestAnimationFrame(apply); });
  return () => { stop(); cancelAnimationFrame(raf); cancelAnimationFrame(sraf); removeEventListener("scroll", onScroll); removeEventListener("resize", onResize); hero.removeEventListener("pointermove", onMove); };
}

/* ---------- Custom cursor (desktop only; toggleable in Settings) ---------- */
export function initCursor() {
  const el = document.getElementById("cursor"); if (!el) return;
  if (coarse || !matchMedia("(hover:hover)").matches) { el.style.display = "none"; return; }
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0;
  const dot = el.querySelector("i"), ring = el.querySelector("b");
  const tick = () => {
    rx += (x - rx) * .18; ry += (y - ry) * .18;
    dot.style.transform = `translate3d(${x}px,${y}px,0)`; ring.style.transform = `translate3d(${rx}px,${ry}px,0) scale(var(--s,1))`;
    raf = (Math.abs(x - rx) + Math.abs(y - ry) > .1) ? requestAnimationFrame(tick) : 0;
  };
  addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  const hot = "a,button,.card,.proj,input,textarea,[role=radio],[role=switch]";
  document.addEventListener("pointerover", (e) => { el.classList.toggle("hot", !!e.target.closest(hot)); });
  document.addEventListener("pointerleave", () => { el.style.opacity = 0; });
  document.addEventListener("pointerenter", () => { el.style.opacity = 1; });
}

/* ---------- 3D buttons, magnetic hover, card tilt, click pulse, glow ---------- */
const TILT = ".card,.skill,.proj,.svc,.step,.tl";
export function initInteractions() {
  /* Click pulse ripple + press-down (works for mouse AND touch) */
  document.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(".btn,.icon-btn,.to-top,.card,.proj,.socials a,.themes button,.mode button");
    if (!el || el.disabled) return;
    if (el.matches(".btn,.icon-btn,.to-top")) { el.classList.add("pressing"); const rel = () => { el.classList.remove("pressing"); removeEventListener("pointerup", rel); removeEventListener("pointercancel", rel); }; addEventListener("pointerup", rel); addEventListener("pointercancel", rel); }
    if (isReduced()) return;
    const r = el.getBoundingClientRect(), s = document.createElement("span");
    const d = Math.max(r.width, r.height) * 2;
    s.className = "ripple"; s.setAttribute("aria-hidden", "true");
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    el.append(s); setTimeout(() => s.remove(), 650);
  }, { passive: true });

  glow();
  if (coarse) return;   // touch devices: tap feedback only (above), no hover tilt/magnet

  document.addEventListener("pointermove", (e) => {
    const m = e.target.closest?.(".magnetic");
    document.querySelectorAll(".magnetic.mag-on").forEach((b) => { if (b !== m) { b.style.transform = ""; b.classList.remove("mag-on"); } });
    const k = motion();
    if (m && k) {
      const r = m.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
      m.style.transform = `perspective(600px) translate3d(${nx * 18 * k}px,${ny * 14 * k - 3}px,0) rotateX(${-ny * 14 * k}deg) rotateY(${nx * 16 * k}deg)`;
      m.style.setProperty("--sx", `${(nx + .5) * 100}%`); m.classList.add("mag-on");
    }
    const f = e.target.closest?.(".tilt .frame");
    if (f && k) { const r = f.getBoundingClientRect(); f.style.transform = `rotateX(${((e.clientY - r.top) / r.height - .5) * -8 * k}deg) rotateY(${((e.clientX - r.left) / r.width - .5) * 8 * k}deg)`; }
    const t = e.target.closest?.(TILT);
    if (t && k) {
      const r = t.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
      t.style.transitionDelay = "0s"; t.classList.add("tilting");
      t.style.transform = `perspective(900px) translateY(-4px) rotateX(${-ny * 7 * k}deg) rotateY(${nx * 9 * k}deg)`;
    }
  }, { passive: true });
  document.addEventListener("pointerout", (e) => {
    const m = e.target.closest?.(".magnetic"); if (m && !m.contains(e.relatedTarget)) { m.style.transform = ""; m.classList.remove("mag-on"); }
    const f = e.target.closest?.(".tilt .frame"); if (f && !f.contains(e.relatedTarget)) f.style.transform = "";
    const t = e.target.closest?.(TILT); if (t && !t.contains(e.relatedTarget)) { t.style.transform = ""; t.classList.remove("tilting"); }
  });
}
function glow() {
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest?.(".card,.skill"); if (!el) return;
    const r = el.getBoundingClientRect(); el.style.setProperty("--mx", `${e.clientX - r.left}px`); el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });
}
