/* UI behaviour: content rendering, reveals, typing, nav, panels, modal, form. */
import * as C from "./content.js";
import { sfx } from "./audio.js";
import { lowPower } from "./fx.js";
import { isReduced } from "./prefs.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const R = isReduced;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const bootTime = Date.now();

/* ---------- Render content ---------- */
function artSVG(seed) {
  const r = (n) => { const x = Math.sin(seed * 999 + n * 77) * 10000; return x - Math.floor(x); };
  let s = '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">';
  const kind = seed % 4;
  for (let i = 0; i < 9; i++) {
    const x = 20 + r(i) * 280, y = 15 + r(i + 20) * 170, k = 14 + r(i + 40) * 60;
    if (kind === 0) s += `<circle cx="${x | 0}" cy="${y | 0}" r="${k | 0}" opacity="${.25 + r(i) * .5}"/>`;
    else if (kind === 1) s += `<rect x="${x | 0}" y="${y | 0}" width="${k | 0}" height="${(k * .6) | 0}" rx="6" transform="rotate(${(r(i) * 40 - 20) | 0} ${x | 0} ${y | 0})" opacity="${.25 + r(i) * .5}"/>`;
    else if (kind === 2) s += `<path d="M${x | 0} ${y | 0} q ${k | 0} ${-k | 0} ${(k * 2) | 0} 0 t ${(k * 2) | 0} 0" opacity="${.3 + r(i) * .5}"/>`;
    else s += `<path d="M${x | 0} ${y | 0} l ${k | 0} ${(k / 2) | 0} l ${-k | 0} ${(k / 2) | 0} z" opacity="${.3 + r(i) * .5}"/>`;
  }
  return s + "</svg>";
}

function render() {
  const live = C.site.socials.filter((s) => s.url);
  const socialHTML = (C.site.socials).map((s) => s.url
    ? `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)}" data-sfx="click"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${s.icon}"/></svg></a></li>`
    : "").join("");
  const empty = `<li class="ph mono" style="letter-spacing:.08em;text-transform:none">Social links not set yet — add URLs in js/content.js</li>`;
  $("#heroSocials").innerHTML = live.length ? socialHTML : "";   // hide on hero when empty
  $("#contactSocials").innerHTML = live.length ? socialHTML : empty;
  const mail = $("#emailLink"); mail.href = `mailto:${C.site.email}`; mail.textContent = C.site.email;

  $("#aboutCards").innerHTML = C.aboutCards.map((c, i) =>
    `<button class="card" type="button" aria-expanded="${i === 0}" data-reveal data-sfx="toggle" style="--d:${i * 70}ms"><h3>${esc(c.title)}<i aria-hidden="true">+</i></h3><p>${esc(c.text)}</p></button>`).join("");
  $("#skillsGrid").innerHTML = C.skills.map((s, i) =>
    `<article class="skill" data-reveal style="--d:${i * 70}ms"><svg class="skill__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${C.icons[s.icon] || ""}</svg><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p>${typeof s.level === "number" ? `<div class="meter" role="img" aria-label="${s.level} percent"><i style="--v:${s.level / 100}"></i></div>` : ""}</article>`).join("");
  $("#stackList").innerHTML = C.stack.map((t) => `<li>${esc(t)}</li>`).join("");
  $("#projGrid").innerHTML = C.projects.map((p, i) =>
    `<button class="proj ${p.big ? "big" : ""}" type="button" data-id="${p.id}" data-reveal data-sfx="open" style="--d:${i * 80}ms" aria-haspopup="dialog" aria-label="Open project: ${esc(p.title)}">
      <div class="proj__art" style="--x:${20 + (i * 23) % 60}%;--y:${25 + (i * 17) % 50}%">${artSVG(p.seed)}<div class="proj__over"><span>VIEW PROJECT</span></div></div>
      <div class="proj__body"><span class="mono">${esc(p.kind)}</span><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p><ul class="tags">${p.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></button>`).join("");
  $("#svcGrid").innerHTML = C.services.map((s, i) => `<article class="svc" data-reveal style="--d:${i * 70}ms"><b>0${i + 1}</b><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`).join("");
  $("#procList").innerHTML = C.process.map((s, i) => `<li class="step" data-reveal style="--d:${i * 70}ms"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("");
  $("#timeline").innerHTML = C.journey.map((s, i) => `<li class="tl" data-reveal style="--d:${i * 80}ms"><span class="mono">${esc(s.when)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("");
  $("#year").textContent = new Date().getFullYear();
}

/* ---------- Text splitting & reveals ---------- */
function split(el) {
  const text = el.textContent; el.setAttribute("aria-label", text); el.textContent = "";
  let i = 0;
  text.split(" ").forEach((word, wi, arr) => {
    const w = document.createElement("span"); w.style.cssText = "display:inline-block;white-space:nowrap"; w.setAttribute("aria-hidden", "true");
    [...word].forEach((ch) => { const s = document.createElement("span"); s.className = "ch"; s.style.setProperty("--i", i++); s.textContent = ch; w.append(s); });
    el.append(w); if (wi < arr.length - 1) el.append(" ");
  });
}

function reveals() {
  $$("[data-split]").forEach(split);
  const solo = $("[data-split-solo]");
  if (solo) { solo.dataset.text = "SOLO"; split(solo); }
  const targets = $$("[data-reveal],[data-split],[data-split-solo]");
  if (!("IntersectionObserver" in window) || R()) { targets.forEach((t) => t.classList.add("in")); return; }
  const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15, rootMargin: "0px 0px -6% 0px" });
  // Hero reveals wait until the loader has finished so the entrance is actually seen.
  const hero = targets.filter((t) => t.closest("#home")), rest = targets.filter((t) => !t.closest("#home"));
  rest.forEach((t) => io.observe(t));
  let went = false; const go = () => { if (went) return; went = true; hero.forEach((t, i) => { t.style.setProperty("--d", `${i * 60}ms`); io.observe(t); }); };
  window.addEventListener("solo:ready", go, { once: true }); setTimeout(go, 6000);
  return io;
}

/* ---------- Changing title: typewriter + occasional glitch ---------- */
function roles() {
  const el = $("#role"), solo = $("[data-split-solo]"); let i = 0, stop = false;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  (async function run() {
    while (!stop) {
      const word = C.site.roles[i % C.site.roles.length];
      if (R()) { el.textContent = word; await wait(3000); i++; continue; }   // reduced motion: calm swap, no typing
      for (let k = 1; k <= word.length; k++) { el.textContent = word.slice(0, k); await wait(70 + Math.random() * 50); }
      el.classList.remove("swap"); await wait(1800);
      for (let k = word.length - 1; k >= 0; k--) { el.textContent = word.slice(0, k); await wait(32); }
      await wait(160); i++;
      while (document.hidden) await wait(500);
    }
  })();
  // Controlled glitch: only every 7–12 s, ~350 ms long
  (function glitch() {
    setTimeout(() => { if (!document.hidden && solo) { solo.classList.add("glitching"); setTimeout(() => solo.classList.remove("glitching"), 380); } glitch(); }, 7000 + Math.random() * 5000);
  })();
}

/* ---------- Nav, progress, back-to-top, active link ---------- */
function scrollUI() {
  const nav = $("#nav"), bar = $("#progress"), top = $("#toTop");
  let raf = 0;
  const update = () => {
    raf = 0; const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    nav.classList.toggle("scrolled", y > 24); top.classList.toggle("show", y > innerHeight * .8);
  };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true }); update();
  top.addEventListener("click", () => scrollTo({ top: 0, behavior: R() ? "auto" : "smooth" }));

  const links = $$(".nav__links a"), map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) { links.forEach((a) => a.classList.remove("active")); const a = map.get(e.target.id) || (["services","process","journey"].includes(e.target.id) ? map.get("skills") : null); a?.classList.add("active"); }
  }), { rootMargin: "-45% 0px -50% 0px" });
  ["home", "about", "skills", "projects", "services", "process", "journey", "contact"].forEach((id) => { const s = document.getElementById(id); s && io.observe(s); });

  // Page-transition wipe on in-page navigation
  const wipe = document.createElement("div"); wipe.className = "wipe"; document.body.append(wipe);
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a || R()) return;
    const id = a.getAttribute("href").slice(1); if (!id || !document.getElementById(id)) return;
    wipe.classList.remove("go"); void wipe.offsetWidth; wipe.classList.add("go");
  });
}

/* ---------- Drawer + panels ---------- */
function overlays() {
  const burger = $("#burger"), drawer = $("#drawer"), panels = { themeBtn: $("#themePanel"), soundBtn: $("#soundPanel"), fxBtn: $("#fxPanel") };
  let opener = null;
  const setOpen = (el, on) => { el.classList.toggle("open", on); el.setAttribute("aria-hidden", String(!on)); el.inert = !on; };
  const closePanels = (except) => Object.entries(panels).forEach(([b, p]) => { if (p !== except && p.classList.contains("open")) { setOpen(p, false); $("#" + b).setAttribute("aria-expanded", "false"); } });
  const closeDrawer = () => { setOpen(drawer, false); burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-label", "Open menu"); document.body.classList.remove("lock"); };

  burger.addEventListener("click", () => {
    const on = !drawer.classList.contains("open"); closePanels(); setOpen(drawer, on);
    burger.setAttribute("aria-expanded", String(on)); burger.setAttribute("aria-label", on ? "Close menu" : "Open menu");
    document.body.classList.toggle("lock", on); sfx(on ? "open" : "close");
  });
  drawer.addEventListener("click", (e) => { if (e.target.closest("a")) { closeDrawer(); sfx("nav"); } });

  Object.entries(panels).forEach(([bid, p]) => {
    const b = $("#" + bid);
    b.addEventListener("click", (e) => { e.stopPropagation();
      const on = !p.classList.contains("open"); closePanels(p); closeDrawer(); setOpen(p, on); b.setAttribute("aria-expanded", String(on)); opener = on ? b : null;
      if (on) p.querySelector("button,input")?.focus({ preventScroll: true });
    });
    $("[data-close]", p).addEventListener("click", () => { setOpen(p, false); b.setAttribute("aria-expanded", "false"); b.focus(); sfx("close"); });
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".panel,.nav__tools")) closePanels(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (drawer.classList.contains("open")) { closeDrawer(); burger.focus(); }
    closePanels(); opener?.focus();
  });
  matchMedia("(min-width:900px)").addEventListener("change", (m) => m.matches && closeDrawer());
}

/* ---------- About cards, project modal ---------- */
function interactive() {
  $("#aboutCards").addEventListener("click", (e) => { const c = e.target.closest(".card"); if (c) c.setAttribute("aria-expanded", String(c.getAttribute("aria-expanded") !== "true")); });

  const modal = $("#modal");
  const open = (id) => {
    const p = C.projects.find((x) => x.id === id); if (!p) return;
    $("#mKind").textContent = p.kind; $("#mTitle").textContent = p.title; $("#mDesc").textContent = p.desc;
    $("#mArt").innerHTML = artSVG(p.seed);
    $("#mTags").innerHTML = p.tags.map((t) => `<li>${esc(t)}</li>`).join("");
    $("#mPoints").innerHTML = p.points.map((t) => `<li>${esc(t)}</li>`).join("");
    const a = $("#mLink"), has = !!p.url;
    if (has) { a.href = p.url; a.removeAttribute("aria-disabled"); a.tabIndex = 0; } else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); a.tabIndex = -1; }
    $("#mNote").textContent = has ? "" : "No link yet — add a URL in js/content.js";
    modal.showModal(); document.body.classList.add("lock");
  };
  const close = () => { if (modal.open) { modal.close(); sfx("close"); } };
  $("#projGrid").addEventListener("click", (e) => { const b = e.target.closest(".proj"); if (b) open(b.dataset.id); });
  $("#modalX").addEventListener("click", close);
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  modal.addEventListener("close", () => document.body.classList.remove("lock"));
  $("#mLink").addEventListener("click", (e) => { if (!$("#mLink").getAttribute("href")) e.preventDefault(); });
}

/* ---------- Clock ---------- */
function clock() {
  const el = $("#clock"); const f = () => { if (!document.hidden) el.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }); };
  f(); setInterval(f, 1000);
}

/* ---------- Contact form: validation + spam protection ---------- */
function form() {
  const f = $("#form"), status = $("#formStatus"), btn = $("#sendBtn");
  const rules = {
    name: (v) => v.trim().length < 2 ? "Please enter your name (2+ characters)." : "",
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address.",
    message: (v) => v.trim().length < 10 ? "Your message should be at least 10 characters." : /(https?:\/\/[^\s]+[\s\S]*){4,}/i.test(v) ? "Too many links in one message." : "",
  };
  const ids = { name: "e-name", email: "e-email", message: "e-msg" };
  const check = (n) => { const inp = f.elements[n], m = rules[n](inp.value); $("#" + ids[n]).textContent = m; inp.closest(".field").classList.toggle("bad", !!m); inp.setAttribute("aria-invalid", String(!!m)); return !m; };
  Object.keys(rules).forEach((n) => { f.elements[n].addEventListener("blur", () => check(n)); f.elements[n].addEventListener("input", () => { if (f.elements[n].closest(".field").classList.contains("bad")) check(n); }); });

  const say = (msg, ok) => { status.textContent = msg; status.className = "status " + (ok ? "ok" : "bad"); };
  f.addEventListener("submit", async (e) => {
    e.preventDefault(); status.textContent = "";
    const valid = Object.keys(rules).map(check).every(Boolean);
    if (!valid) { say("Please fix the highlighted fields.", false); sfx("error"); f.querySelector(".bad input,.bad textarea")?.focus(); return; }
    // Spam protection: honeypot, minimum fill time, client-side rate limit
    if (f.elements.website.value) { say("Message sent. Thank you!", true); return; }       // silently drop bots
    if (Date.now() - bootTime < 3000) { say("That was quick — please try again in a moment.", false); sfx("error"); return; }
    try { const last = +localStorage.getItem("solo.lastSend") || 0; if (Date.now() - last < 30000) { say("Please wait a few seconds before sending another message.", false); sfx("error"); return; } } catch {}

    const data = { name: f.elements.name.value.trim(), email: f.elements.email.value.trim(), message: f.elements.message.value.trim() };
    btn.disabled = true; btn.firstElementChild.textContent = "SENDING…";
    try {
      if (C.site.formEndpoint) {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
        const r = await fetch(C.site.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data), signal: ctl.signal });
        clearTimeout(t); if (!r.ok) throw new Error("bad status " + r.status);
        say("Message sent — thank you! I'll get back to you soon.", true);
      } else {
        // No backend configured: be honest and hand off to the visitor's mail app.
        const body = encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`);
        location.href = `mailto:${C.site.email}?subject=${encodeURIComponent("Hello from " + data.name)}&body=${body}`;
        say("Opening your email app with the message ready to send.", true);
      }
      try { localStorage.setItem("solo.lastSend", String(Date.now())); } catch {}
      sfx("success"); f.reset(); Object.keys(rules).forEach((n) => f.elements[n].closest(".field").classList.remove("bad"));
    } catch {
      say("Couldn't send the message. Check your connection and try again, or email me directly.", false); sfx("error");
    } finally { btn.disabled = false; btn.firstElementChild.textContent = "SEND MESSAGE"; }
  });
}

/* ---------- Loader ---------- */
export function loader() {
  const L = $("#loader"), bar = $("#loaderBar"), log = $("#loaderLog");
  const steps = ["INITIALIZING…", "LOADING THEMES…", "TUNING AUDIO ENGINE…", "SYNCING INTERFACE…", "WELCOME."];
  const ready = new Promise((res) => { const img = $("#portraitImg"); const done = () => res(); img.complete ? done() : (img.addEventListener("load", done, { once: true }), img.addEventListener("error", done, { once: true })); });
  const min = R() ? 200 : 1700; let p = 0;
  const started = performance.now();
  const iv = setInterval(() => { p = Math.min(.92, p + .06); bar.style.transform = `scaleX(${p})`; log.textContent = steps[Math.min(3, p * 4 | 0)]; }, 130);
  return Promise.all([ready, new Promise((r) => setTimeout(r, min)), new Promise((r) => document.readyState === "complete" ? r() : addEventListener("load", r, { once: true }))]).then(() => {
    clearInterval(iv); bar.style.transform = "scaleX(1)"; log.textContent = steps[4];
    return new Promise((r) => setTimeout(() => { L.classList.add("done"); L.setAttribute("aria-hidden", "true"); window.dispatchEvent(new Event("solo:ready")); setTimeout(() => L.remove(), 900); r(); }, 350));
  });
}

export function initUI() {
  render(); const io = reveals(); roles(); scrollUI(); overlays(); interactive(); clock(); form();
  if (lowPower) document.body.classList.add("lowfx");
  return io;
}
