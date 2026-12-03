# Native apps (Capacitor): building and installing on your phones

Status: prepared ahead of M8 (ADR-0043, Proposed). The web app (GitHub Pages) does not change. The native shells wrap the same build.

## What this is, in plain words
Capacitor puts the web app inside a small native app, one for iPhone and one for Android. The app files are inside the native app, so it works offline without the service worker. Later, M8 adds what a Home Screen web app cannot do: reliable background audio, the iOS Keychain for keys, notifications, and native speech recognition. Your learning data stays on the phone, as before. The native app has its own storage, separate from the Home Screen web app, so move your data with Settings → Backup (export in one app, import in the other).

The cloud environment that prepared this has no Mac, Xcode or Android SDK. So the native projects were generated and synced there as a test, but never built or run. Everything below is for you to do on your Mac.

## One-time setup on the Mac
1. Install **Node 22** (nodejs.org, LTS) and turn on pnpm: `corepack enable`.
2. Install **Xcode** from the Mac App Store. Open it once and accept the licence. Then run `xcode-select --install` in Terminal.
3. Install **Android Studio** (developer.android.com/studio). On first start, let it install the Android SDK.
4. Get the repo and install: `git clone https://github.com/Lidong-RobinHood/lingua-worlds.git && cd lingua-worlds && pnpm install`.
5. Turn off Capacitor's usage statistics (privacy rule P1): `cd apps/mobile && npx cap telemetry off && cd ../..`.
6. Decide the **app id** (ADR-0043 §2). The placeholder is `io.github.lidongrobinhood.linguaworlds` in `apps/mobile/capacitor.config.ts`. Change it now if you want a different one: it cannot change after the first install.
7. Create the native projects (once):
   ```
   pnpm mobile:build
   cd apps/mobile
   npx cap add ios
   npx cap add android
   cd ../..
   ```
   The generated projects target iOS 15 or later and Android 7 (API 24) or later. `npx cap doctor` (in `apps/mobile`) checks your tools.

## Every time the web app changed
```
pnpm mobile:sync
```
This builds the web app with relative paths (`VITE_BASE=./`) and copies it into both native projects. Then rebuild in Xcode or Android Studio as described below.

## iPhone (Xcode)
1. Open the project: `cd apps/mobile && npx cap open ios`.
2. **Background audio (ADR-0043 §8).** In Xcode, select the target "App", open "Signing & Capabilities", click "+ Capability", choose "Background Modes" and tick "Audio, AirPlay, and Picture in Picture". This adds `UIBackgroundModes = audio` to `Info.plist`.
3. **Signing, free option.**
   - Xcode → Settings → Accounts: add your Apple ID.
   - In "Signing & Capabilities", choose your "Personal Team" and keep "Automatically manage signing" on.
   - The app runs for 7 days, then needs to be installed again from Xcode. Your data stays.
4. Connect the iPhone with a cable. On the iPhone, turn on Settings → Privacy & Security → Developer Mode (it restarts), then trust the Mac.
5. Choose the iPhone as the run destination and press ▶ (Run). The first time, approve the developer on the iPhone under Settings → General → VPN & Device Management.
6. **TestFlight (optional, costs money).** TestFlight needs the Apple Developer Program, 99 USD a year (ADR-0043 §10). With it:
   - Product → Archive, then Distribute App → TestFlight & App Store → Upload.
   - In App Store Connect, fill in the privacy label as "Data Not Collected": no analytics, no accounts, no server, and calls to AI providers only with your own key when you trigger them.
   - Add yourself as an internal tester and install the build from the TestFlight app.

## Android (Android Studio)
1. Open the project: `cd apps/mobile && npx cap open android`. Wait for "Gradle sync" to finish.
2. On the phone, open Settings → About phone and tap "Build number" 7 times. Then open Settings → System → Developer options and turn on "USB debugging". Connect the cable and allow the computer.
3. Choose the phone in the device list and press ▶ (Run). This installs a debug build. It is free and does not expire.
4. Optional, to install without the cable later: Build → Build App Bundle(s) / APK(s) → Build APK(s). Copy `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk` to the phone and open it (allow "Install unknown apps" for your file manager).

## After the first successful builds
Commit `apps/mobile/ios` and `apps/mobile/android` on the work branch (ADR-0043 §9). Do not edit `android/capacitor.settings.gradle` or `ios/App/CapApp-SPM/Package.swift` by hand: `cap sync` rewrites them.

## On-device checklist (native builds)
Record the results in `docs/known-pitfalls.md` (table "On-device results"). M8 acceptance (ROADMAP M8, TEST_PLAN §8 and §9):

- [ ] **ES proof:** an ES session and an ES episode run in **both** native builds with background audio and lock-screen controls.
- [ ] Core, packs and UI unchanged except the composition root; all CI gates green.
- [ ] The app opens offline (airplane mode) on first start after install; hash routes work after an app restart.
- [ ] No service worker inside the app, and no update banner (expected).
- [ ] Clip playback (▶ Listen) works. Seeking and replaying a clip works (Range requests on `capacitor://` and `https://localhost`).
- [ ] With the screen locked, audio keeps playing for 30 min with the playlist. Gaps are not audible. Interruptions (call, Siri, notification) are handled and playback resumes.
- [ ] Lock-screen metadata and play/pause/next/previous; Bluetooth headset, car and AirPods buttons.
- [ ] Settings → Backup → Export opens the share sheet. Saving to Files/Drive works, and the file imports again in the other app (Home Screen web app ↔ native app).
- [ ] "Cancel" on the share sheet changes nothing and shows no error.
- [ ] Import: the file picker opens, and a backup from the Home Screen web app imports.
- [ ] Settings → Storage shows the usage. Note the `persist()` result in the native app.
- [ ] iOS: content is not hidden under the status bar or the notch (portrait and landscape).
- [ ] Android: content is not hidden under the status or navigation bar (edge-to-edge).
- [ ] Japanese IME and accent keyboards in the answer field; Enter while composing is ignored.
- [ ] VoiceOver/TalkBack read target-language text in the right voice.
- [ ] No network request without a user action (Settings → Privacy → Network log stays empty with default settings).
- [ ] Battery: drain during a 30-min episode.
- [ ] Later in M8 (when built): native STT, Keychain/Keystore keys, opt-in reminders, ML Kit handwriting.
