# SOLO — build the mobile app (Android & iOS)

The website is unchanged. This adds a Capacitor wrapper (`capacitor.config.json`, `js/native.js`, `resources/`).
Inside the app, `js/native.js` hides the splash screen, styles the status bar and handles the Android Back button.

## Easiest: get the APK from GitHub (no installs)
1. Create a free GitHub account and a new **private** repository.
2. Upload this whole `solo` folder to it (GitHub → "Add file → Upload files"; make sure `.github/workflows/android-apk.yml` is included).
3. Open the repo's **Actions** tab → **Build Android APK** → **Run workflow**.
4. After ~5–8 minutes open the finished run and download **SOLO-debug-apk** (a zip containing `app-debug.apk`).
5. Send the APK to your phone, tap it, allow "Install unknown apps", install.

## Or on your own computer
Requirements: Node 20+, Android Studio (includes the Android SDK + Java).
```bash
npm install
npm run app:add:android      # once
npm run app:icons            # app icon + splash from resources/
npm run app:sync             # builds web → dist and copies into the app
npm run app:open:android     # opens Android Studio → Build ▸ Build APK(s)
# or from the terminal:  npm run app:apk   → android/app/build/outputs/apk/debug/app-debug.apk
```
After any website change: `npm run app:sync`, then rebuild.

## iOS
Needs a Mac with Xcode (and an Apple Developer account to install on a real iPhone/App Store).
```bash
npm run app:add:ios && npm run app:icons && npm run app:sync && npm run app:open:ios
```

## Play Store
The debug APK is for your own phone. For Google Play you need a signed release bundle (AAB):
Android Studio → Build ▸ Generate Signed Bundle / APK, and change `appId` in `capacitor.config.json` to your own (e.g. `com.yourname.solo`) before first upload.
