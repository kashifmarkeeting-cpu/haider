import { initTheme } from "./theme.js";
import { initAudio } from "./audio.js";
import { initBackground, initHero, initCursor, initInteractions } from "./fx.js";
import { initSettings } from "./settings.js";
import { initUI, loader } from "./ui.js";
import { initNative, isNative } from "./native.js";

/* Order matters: UI renders content first, then effects attach to it. */
initNative();
initUI();
initTheme();
initAudio();
initSettings();
initBackground();
initHero();
initCursor();
initInteractions();
loader();

/* PWA: installable + offline shell. Skipped on file:// */
if (!isNative && "serviceWorker" in navigator && location.protocol.startsWith("http")) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
