# SOLO — Digital Identity

Premium interactive portfolio. Plain HTML + CSS + ES modules: **no dependencies, no build tools required**.
(The sandbox I built this in had no npm access, so I chose a zero-dependency stack instead of React/Vite. The code is split into small ES modules, so porting to React/TypeScript later is straightforward.)

## Run it
```bash
cd solo
python3 -m http.server 5173      # or: npx serve .   /   npm run dev
# open http://localhost:5173
```
It must be served over http(s) (ES modules don't load from file://).

## Production build
```bash
node scripts/build.mjs           # or: npm run build   → ./dist
```
Upload `dist/` to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages). HTTPS enables PWA install + offline.
Hosting in a sub-folder? Change `<base href="/">` in `404.html`.

## Edit your content
- `js/content.js` — email, social URLs, about cards, skills (add `level: 0–100` to show a meter), projects, services, timeline. Everything marked `[Edit…]` is a placeholder; no qualifications or clients are claimed.
- Contact form: set `site.formEndpoint` (Formspree/Getform/your API, JSON POST). If empty, the form opens the visitor's email app — it never pretends a message was delivered.
- Portrait: `assets/portrait-*.webp` are lossless-looking WebP copies of your exact PNG (resized only). Effects are layered around it; the photo itself is never filtered or edited.

## Structure
```
index.html  404.html  manifest.webmanifest  sw.js
css/styles.css      theme tokens (:root[data-theme]) + all layout
js/theme.js         4 themes, auto-rotate (30–60 s), manual lock, persistence
js/audio.js         synthesized ambient music + UI sounds (no audio files)
js/fx.js            background canvas, hero particles, cursor, parallax, magnetic
js/ui.js            rendering, reveals, typing, nav, modal, form
js/prefs.js         saved preferences (swap storage adapter for Capacitor)
```

## Later: Android / iOS
PWA is ready (manifest, icons, service worker). For native:
```bash
npm i @capacitor/core @capacitor/cli && npx cap init SOLO com.solo.app --web-dir=dist
npm run build && npx cap add android && npx cap add ios && npx cap sync
```
Use `@capacitor/preferences` inside `js/prefs.js` and `@capacitor/splash-screen` for the splash.
