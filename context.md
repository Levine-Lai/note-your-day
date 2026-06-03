# Project Context

## App

`note-your-day` is a local-first Android-oriented daily notes MVP. The product goal is simple: record thoughts for each day, mainly a few sentences, with enough room for longer writing.

Current product constraints:

- Minimal, direct UI.
- No password for now.
- No account or cloud sync.
- Local storage only.
- Android target via Capacitor.

## Current UX

- Main page shows only a month calendar.
- Header shows the current month plus three icon buttons: previous month, today, next month.
- Clicking a date opens a small modal editor.
- The modal has the date title, close button, textarea, delete button, and save button.
- The textarea intentionally has no placeholder text.
- Mood/status buttons were removed by user request.
- Saved days show a unified teal/green calendar cell treatment and a small dot.
- Calendar cell color intensity is based on note length.
- Today is outlined.
- Days outside the current month are dimmed but clickable.

## Data

Storage is browser/WebView `localStorage`.

Key:

```text
note-your-day.entries.v1
```

Current entry shape:

```ts
type DayEntry = {
  date: string
  text: string
  updatedAt: string
}
```

Older records may include `mood`; current code ignores it.

## Tech Stack

- Vite
- React
- TypeScript
- `lucide-react`
- Capacitor Android

Important files:

- `src/App.tsx`: calendar, modal editing, localStorage data flow.
- `src/App.css`: responsive calendar and modal styling.
- `src/index.css`: global theme.
- `capacitor.config.ts`: Capacitor app id/name/webDir.
- `android/keystore.properties.example`: template for release signing secrets.
- `android/`: generated Capacitor Android project.
- `eslint.config.js`: ignores generated/build directories.

Capacitor config:

```ts
appId: 'com.noteyourday.app'
appName: '\u8bb0\u65e5'
webDir: 'dist'
```

The escaped app name is intentional to avoid Windows/PowerShell encoding issues while still rendering as `记日`.

## Commands

PowerShell should use `.cmd` wrappers:

```powershell
npm.cmd run dev -- --host 0.0.0.0
npm.cmd run lint
npm.cmd run build
```

Local preview:

```text
http://localhost:5173/
```

Android packaging should be done only when requested:

```powershell
npm.cmd run build
npx.cmd cap sync android
cd android
.\gradlew.bat :app:assembleDebug --no-daemon --console=plain
```

APK path:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Release packaging is configured but requires user-provided secrets:

```text
android/keystore.properties
```

Required fields:

```properties
storeFile=absolute path to the .jks file
storePassword=keystore password
keyAlias=note-your-day, unless the user chose another alias
keyPassword=key password
```

Before a release update, increment `versionCode` and update `versionName` in `android/app/build.gradle`. Use the same release keystore for every update.

Release builds fail early if `android/keystore.properties` is missing or incomplete. Debug/frontend work is unaffected by missing release signing secrets.

## Local Android Environment

Known working paths:

```text
JAVA_HOME=C:\Users\Administrator\.jdks\microsoft-jdk-21
ANDROID_HOME=C:\Users\Administrator\AppData\Local\Android\Sdk
ANDROID_SDK_ROOT=C:\Users\Administrator\AppData\Local\Android\Sdk
```

Gradle wrapper uses:

```text
https://downloads.gradle.org/distributions/gradle-8.14.3-bin.zip
```

Project-local Gradle cache:

```text
.gradle-user
```

Release signing template:

```text
android/keystore.properties.example
```

## Last Verified State

As of 2026-06-03:

- `npm.cmd run lint` passed.
- `npm.cmd run build` passed.
- Gradle `:app:help` passed after adding release signing configuration.
- Browser interaction verified: click date, modal opens, text saves, modal closes, calendar cell reflects saved record, no console errors.
- Android debug APK was rebuilt after the modal-calendar change.
- APK signature verification passed.

## User Preferences Captured

- Main screen should stay calendar-only.
- No mood/status switch buttons.
- No default textarea prompt.
- Do not package Android after every small change; package when the user is satisfied or asks for it.
- Keep `context.md` updated after changes worth preserving for future handoff.
