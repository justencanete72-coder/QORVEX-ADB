# QORVEX ADB — Phase 1

AMOLED black-and-white PWA + Android companion APK scaffold.

## What works in Phase 1
- PWA dashboard with live browser/device details where the browser exposes them.
- Battery API is best-effort; many browsers do not expose it.
- Local profile preferences and operation log (stored on this device).
- Installable PWA shell and offline caching.
- Android companion app checks whether Shizuku's binder is available and requests the app's Shizuku permission.
- Companion app shows Android/device information and clearly reports unavailable/unsupported states.

## Important limitations
- A PWA cannot directly call Shizuku. The Android companion is the native bridge.
- The Phase 1 PWA and APK are separate deliverables; the local authenticated bridge protocol and real system-setting operations are Phase 2.
- No FPS counter, CPU temperature sensor, RAM cleaner, GPU overclock, thermal bypass, or game injection is claimed here. Android does not expose all of these to ordinary apps, and Shizuku's shell identity is still restricted.
- No settings are changed by this Phase 1 build.

## Run the PWA on your phone
1. Extract this ZIP.
2. Open `pwa/index.html` in a browser for a quick preview (some PWA features require HTTPS or localhost).
3. For install/offline support, publish the `pwa` folder to a static HTTPS host, or run it from localhost.
4. Use Chrome's browser menu → Add to Home screen / Install app.

## Build the Android companion APK
Recommended: GitHub Actions (works from a phone browser).
1. Create a new GitHub repository and upload the contents of this project.
2. Open Actions and run **Build QORVEX ADB Debug APK** (or push to the repository).
3. Download the `qorvex-adb-debug-apk` artifact and install it on your Android device.
4. Install and start Shizuku separately. On Android 11+, Shizuku supports Wireless debugging; follow Shizuku's own on-screen setup.
5. Open QORVEX ADB Companion → Check Shizuku → Grant permission.

You can also open the `android` folder in Android Studio and build `:app:assembleDebug`.

## Project structure
- `pwa/` — installable web app
- `android/` — native Kotlin companion using Shizuku API
- `.github/workflows/android.yml` — cloud APK build

## Phase 2
Add a secure, loopback-only WebView/bridge channel with origin validation and explicit user confirmation for each supported operation. Add only documented, reversible settings after device/API compatibility checks.
