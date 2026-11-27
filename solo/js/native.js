/* Native-app layer (Capacitor). On the normal website this is a no-op.
   Inside the Android/iOS app it: hides the splash, styles the status bar,
   and wires the Android hardware Back button to close menus before exiting. */
const cap = window.Capacitor;
export const isNative = !!(cap && cap.isNativePlatform && cap.isNativePlatform());

export function initNative() {
  if (!isNative) return;
  document.body.classList.add("native");
  const P = cap.Plugins || {};
  try { P.StatusBar?.setStyle({ style: "DARK" }); P.StatusBar?.setBackgroundColor?.({ color: "#06020d" }); } catch {}
  // Keep the splash up until the web loader has finished, then fade it out.
  addEventListener("solo:ready", () => { try { P.SplashScreen?.hide({ fadeOutDuration: 400 }); } catch {} }, { once: true });
  setTimeout(() => { try { P.SplashScreen?.hide(); } catch {} }, 6000); // safety net

  // Android Back: close modal → panels → drawer → scroll to top → exit
  P.App?.addListener?.("backButton", () => {
    const modal = document.getElementById("modal");
    if (modal?.open) return modal.close();
    const openPanel = document.querySelector(".panel.open");
    if (openPanel) return openPanel.querySelector("[data-close]")?.click();
    if (document.getElementById("drawer")?.classList.contains("open")) return document.getElementById("burger").click();
    if (scrollY > 120) return scrollTo({ top: 0, behavior: "smooth" });
    P.App.exitApp();
  });
}
