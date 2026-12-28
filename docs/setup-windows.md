# RoadMind — Windows setup and preview (handoff)

Status 2026-12-28: Phase 1 foundation. Unit tests, typecheck and Expo Doctor pass. Expo Go preview on the Android Emulator works. The native development-build APK has NOT built successfully yet (see Known issues). Do not treat this as Phase 1 complete.

## 1. Prerequisites

| Tool | Version used | Notes |
|---|---|---|
| Node.js | 26.15.1 (`.nvmrc`) | Expo SDK 58 needs >= 22.13 |
| JDK | Microsoft OpenJDK 17 | Set `JAVA_HOME` |
| Android Studio + SDK | Platform 37.0, Build-Tools 37.0.0, Platform-Tools, Emulator, cmdline-tools, NDK 27.1.12297006 | Set `ANDROID_HOME` |
| AVD | `RoadMind_API_37`: Pixel 6, API 37, Google APIs x86_64, 4 GB RAM | Windows Hypervisor Platform must be usable (`emulator -accel-check`) |

## 2. Get the project

Copy the whole folder to a SHORT path, e.g. `C:\roadmind`. Do not copy `node_modules` or `android`; regenerate them:

```powershell
cd C:\roadmind
npm install --legacy-peer-deps
```

`--legacy-peer-deps` is needed because Expo's optional `react-dom` peer wants React 19.3.1 while Expo pins 19.3.0.

## 3. Checks (no emulator needed)

```powershell
npm test -- --runInBand
npm run typecheck
npx expo-doctor
```

Expected: 3 suites / 11 tests pass, no type errors, 20/20 doctor checks.

## 4. Preview in Expo Go (works today)

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\scripts\preview-android.ps1
```

Windows may block `.ps1` files ("running scripts is disabled on this system"). The first line relaxes the policy for the current PowerShell window only; it is your choice to run it. Without it, start the emulator yourself (`emulator -avd RoadMind_API_37 -scale 0.33`) and run `npx expo start --go --android` from the project folder.

The script starts the emulator at 33% scale, moves its window onto the screen, and starts Expo with `--go --android`, which installs Expo Go on the emulator and opens RoadMind. Expo Go is a temporary UI preview only. It does not verify the development build or any native feature.

## 5. Known issues and fixes found

1. Gradle fails with `Unable to establish loopback connection`. Cause: `TEMP`/`TMP` set to the 8.3 short path (`C:\Users\DARUNP~1.X\...`). Fix: set `TEMP` and `TMP` to a long path such as `C:\Temp\roadmind-java` before running Gradle.
2. CMake/Ninja fails with `mkdir(...): No such file or directory` on `react-native-worklets` and `react-native-safe-area-context`. Cause: Windows object path length when the project lives under a deep folder. Moving to `C:\roadmind` fixed worklets; the safe-area codegen path (under `android\app\.cxx`) still fails. Not solved yet. Options to try: shorter root such as `C:\r`, or substitute drive (`subst R: C:\roadmind`).
3. `WORKLETS_STABLE_API_TARGET` compile error. Cause: `react-native-worklets` 0.15.0 was pulled in by peer ranges, but Expo SDK 58 expects 0.13.3 (Reanimated 4.7.1). Fixed by pinning both in `package.json`.
4. Jest needs `@react-native/jest-preset` and `test-renderer@1.3.1` as dev dependencies.
5. `tsconfig.json` must not use `baseUrl` (TypeScript 6 rejects it); the `@/*` alias uses `paths` only.
6. The emulator window can open above the top of the screen. Use `-scale 0.33` and the script's window move.

## 6. Next steps

1. Fix the safe-area CMake path failure (issue 2), then build: `cd android; .\gradlew.bat app:assembleDebug -PreactNativeArchitectures=x86_64` with `TEMP`/`TMP` set as in issue 1.
2. Install the APK on the emulator, verify the five tabs and dark mode, capture logcat.
3. Only then record `EMULATOR_VERIFIED` in `docs/testing.md` and close Phase 1.
4. Nothing from Phase 2 onward has started. Physical-device tests remain deferred.