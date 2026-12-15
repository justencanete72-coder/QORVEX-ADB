# QORVEX ADB — Phase 2

AMOLED black-and-white PWA + Android Companion APK with an embedded, trusted native bridge.

## Phase 2 implementation
- Companion APK hosts the bundled PWA in a WebView using local Android assets only.
- A narrowly scoped JavaScript interface exposes device info, Shizuku status, permission request, and three fixed animation-scale operations.
- WebView navigation is restricted to the packaged `file:///android_asset/pwa/` content; external network requests are blocked by the bundled page CSP and cleartext traffic is disabled.
- Shizuku shell commands are fixed argument arrays. The app does not accept arbitrary shell commands from JavaScript.
- Animation controls require an explicit confirmation and support applying 0.5x or restoring 1.0x for `window_animation_scale`, `transition_animation_scale`, and `animator_duration_scale`.
- Standalone browser PWA remains read-only because browsers cannot access Shizuku.

## Important behavior and limitations
- These animation settings affect Android system UI animations, not game FPS, GPU speed, touch sampling, or thermal limits.
- Shizuku must be running and permission must be granted to this companion app.
- OEM firmware may restrict settings writes. The companion captures prior values before writing and attempts to restore them if a write fails; failures are reported honestly.
- The app does not expose arbitrary ADB commands, package disabling, overlays, or thermal bypasses.
- Phase 2 has not been compiled or tested on a physical device in this environment. Verify the GitHub Actions build and test on the target phone before relying on it.

## Phone-only build
1. Upload the complete contents of this project to the root of your `QORVEX-ADB` GitHub repository, replacing the old Phase 1 files while preserving paths.
2. Open **Actions** → **Build QORVEX ADB Debug APK** → **Run workflow**.
3. When the workflow succeeds, open its run → Artifacts → download `qorvex-adb-debug-apk`.
4. Install `app-debug.apk` on Android.
5. Start Shizuku using its supported setup for your Android version.
6. Open QORVEX ADB Companion, tap **Grant Shizuku**, approve the prompt, then use **Read current**, **Apply 0.5x**, or **Restore 1.0x**.

## PWA hosting
Publish the `pwa/` directory to an HTTPS static host for the standalone read-only PWA. Native Shizuku controls are available only inside the companion APK's bundled interface.

## Project structure
- `pwa/` — standalone installable PWA
- `android/` — native Kotlin companion and bundled PWA assets
- `.github/workflows/android.yml` — cloud debug APK build
