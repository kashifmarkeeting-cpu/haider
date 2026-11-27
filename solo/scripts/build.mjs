// Zero-dependency production build: copies the site into ./dist.
// (For minification/bundling add Vite later — the code is plain ES modules.)
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
rmSync("dist", { recursive: true, force: true }); mkdirSync("dist");
for (const p of ["index.html", "404.html", "sw.js", "manifest.webmanifest", "css", "js", "assets"]) cpSync(p, `dist/${p}`, { recursive: true });
// drop the 5 MB source PNG from the build; the site only uses the optimized WebP set
rmSync("dist/assets/portrait-full.png", { force: true });
// cache-bust the service worker on each build
const sw = readFileSync("dist/sw.js", "utf8").replace(/solo-v\d+[\w-]*/, "solo-" + Date.now().toString(36));
writeFileSync("dist/sw.js", sw);
console.log("Built → dist/");
