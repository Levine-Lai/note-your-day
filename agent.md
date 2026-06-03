# Agent Notes

This file records project-specific workflow rules and pitfalls for future agents.

## Core Rules

- After a meaningful product, architecture, data-model, build-flow, or UX change, update `context.md` in the same turn.
- Do not build a new Android APK after every change. For normal UI/code iteration, run browser/dev verification plus `npm.cmd run lint` and `npm.cmd run build`. Only sync/build Android when the user says the change is satisfactory or explicitly asks for packaging.
- Prefer editing app source in `src/`. Avoid changing generated Android files unless the Android wrapper itself needs work.
- Use `apply_patch` for manual file edits.

## PowerShell And Encoding

- In PowerShell, use `npm.cmd` and `npx.cmd`, not bare `npm` / `npx`. Bare `npm` can resolve to `npm.ps1` and fail with PowerShell execution policy errors.
- For Chinese text, read files with UTF-8 explicitly when checking content:

```powershell
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Get-Content .\src\App.tsx -Encoding UTF8
```

- PowerShell output can display mojibake even when the file itself is valid UTF-8. Confirm with explicit UTF-8 reads before rewriting Chinese text.

## Local Dev

- Start the app with:

```powershell
npm.cmd run dev -- --host 0.0.0.0
```

- Local preview is usually `http://localhost:5173/`.
- If a dev server may already be running, check with:

```powershell
Invoke-WebRequest -UseBasicParsing http://localhost:5173/
```

## Browser Verification

- Browser plugin paths can change between sessions. If using the Codex in-app browser, locate `browser-client.mjs` instead of hardcoding an old versioned path.
- The in-app browser Playwright wrapper has quirks seen in this project:
  - `waitForLoadState({ state: 'networkidle' })` is not supported.
  - `tab.playwright.title()` may not exist.
  - Direct `localStorage` reads inside `evaluate` can fail in this runtime.
- Prefer role/DOM checks for interaction verification, for example: click a day button, wait for `role="dialog"`, fill textarea, save, then check the calendar button label includes the saved text.

## Android Build Notes

- JDK and Android SDK were installed in user-local locations:
  - `C:\Users\Administrator\.jdks\microsoft-jdk-21`
  - `C:\Users\Administrator\AppData\Local\Android\Sdk`
- Gradle wrapper download originally stalled via `services.gradle.org` / GitHub redirect. The wrapper URL was changed to:

```text
https://downloads.gradle.org/distributions/gradle-8.14.3-bin.zip
```

- Use project-local Gradle cache when building:

```powershell
$env:GRADLE_USER_HOME = Join-Path (Get-Location).Path '.gradle-user'
```

- Do not package Android unless the user explicitly asks or confirms they are satisfied with the current change. Normal iteration should stop at browser verification plus `npm.cmd run lint` and `npm.cmd run build`.
- For debug APK-only builds, prefer:

```powershell
.\gradlew.bat :app:assembleDebug --no-daemon --console=plain
```

- For release APK builds:
  - Increment `versionCode` and update `versionName` in `android/app/build.gradle` before packaging.
  - Use the same release keystore every time, otherwise Android will not treat the APK as an update.
  - `android/keystore.properties` is intentionally gitignored. Use `android/keystore.properties.example` as the template.
  - Required user-filled fields are `storeFile`, `storePassword`, `keyAlias`, and `keyPassword`.
  - Do not commit `.jks`, `.keystore`, or `android/keystore.properties`.
  - Use:

```powershell
npm.cmd run build
npx.cmd cap sync android
cd android
.\gradlew.bat :app:assembleRelease --no-daemon --console=plain
```

- Full `assembleDebug` previously produced the APK but appeared to linger in extra Capacitor library tasks. `:app:assembleDebug` finished cleanly.
- If Gradle fails with `Could not move temporary workspace ... groovy-dsl ... to immutable location`, it is usually a stale/corrupt local Gradle DSL cache. Stop Gradle processes, then remove `.gradle-user/caches/8.14.3` after verifying the resolved path is inside the workspace, and rerun the Gradle command.
- If Gradle reports a missing SDK package, install only the requested package with `sdkmanager`. Build-tools `35.0.0` was required by the generated Android project even though `36.0.0` was also installed.
- APK signing verification command:

```powershell
& 'C:\Users\Administrator\AppData\Local\Android\Sdk\build-tools\35.0.0\apksigner.bat' verify --verbose .\android\app\build\outputs\apk\debug\app-debug.apk
```

- Release APK output path is usually `android/app/build/outputs/apk/release/app-release.apk`.

## Data Compatibility

- Current records use `date`, `text`, and `updatedAt`.
- Older MVP records may contain a `mood` field. The current reader ignores it, so do not break existing local data by assuming every record exactly matches the latest type.
