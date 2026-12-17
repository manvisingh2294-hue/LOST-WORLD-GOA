# Building Native PC (.exe) and Android (.apk) Packages

Because this cloud sandbox does not include Windows build tools or the Android SDK/Gradle, use either **Option A (Instant App Install)**, **Option B (1-Click GitHub Actions Build)**, or **Option C (Local PC Build)**.

---

## Option A: Instant Offline App (PC & Android, No Build Needed)
1. Open the game in **Google Chrome** or **Microsoft Edge**.
2. Click **"Install App (PC / Android)"** on the title screen (or use your browser menu → **Install App** / **Add to Home screen**).
3. It installs as a standalone fullscreen app and caches assets for offline play.

---

## Option B: Build `.exe` and `.apk` via GitHub Actions (No Local SDK Needed)
1. Push/sync this project to a GitHub repository.
2. Open the **Actions** tab → select **Build PC (.exe) and Android (.apk)** → click **Run workflow**.
3. Once finished, download **LostWorldGoa-Windows-EXE** (`.exe`) and **LostWorldGoa-Android-APK** (`app-debug.apk`) from the workflow artifacts.

---

## Option C: Build Locally on Your Own PC

### 1. Build the Web Bundle
```bash
npm install
npx vite build --base=./
```

### 2. Build Windows `.exe` (Electron)
```bash
npm install --no-save electron electron-builder
npx electron-builder --config packaging/electron-builder.json --win
```
Output files will appear in the `release/` folder (`LOST WORLD GOA Setup *.exe` and portable `.exe`).

### 3. Build Android `.apk` (Capacitor + Android Studio / JDK 21)
Requires Java 21 and Android SDK installed:
```bash
npm install --no-save @capacitor/core @capacitor/cli @capacitor/android
cp packaging/capacitor.config.json capacitor.config.json
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```
Output APK: `android/app/build/outputs/apk/debug/app-debug.apk`.
