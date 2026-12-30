# RoadMind

Personal, local-first driving companion for beginner drivers. Android is the primary target. This repository currently contains the Phase 1 foundation only.

## เปิด RoadMind บน Android Emulator (Windows)

เปิด Terminal ในโฟลเดอร์ `roadmind` ใช้คำสั่งเดียวกันได้ทั้ง CMD และ PowerShell
ถ้ายังไม่มี `node_modules` ให้รัน `npm.cmd install --legacy-peer-deps` ก่อน

```cmd
powershell -ExecutionPolicy Bypass -File scripts\preview-android.ps1
```

สคริปต์เปิดเครื่องจำลอง Pixel 7 ชื่อ `RoadMind_API_37` แล้วเปิดแอปผ่าน Expo Go และ Metro โดยไม่ต้องสร้าง APK ของ RoadMind เปิด Terminal ค้างไว้ระหว่างใช้งาน กด Ctrl+C เพื่อหยุด Metro

ถ้า Metro เปิดอยู่แล้ว ให้กด `a` ใน Terminal ที่รัน Expo เพื่อเปิดแอปอีกครั้ง

### ย้ายหน้าต่างที่ล้นขอบจอ

เปิด Terminal อีกแท็บในโฟลเดอร์เดียวกันแล้วรันคำสั่งนี้เพื่อย้ายหน้าต่างกลับมาที่มุมซ้ายบนของจอหลัก โดยไม่เริ่ม Metro ใหม่

```cmd
powershell -ExecutionPolicy Bypass -File scripts\preview-android.ps1 -MoveOnly
```

อีกวิธีคือคลิกหน้าต่าง Emulator แล้วกด Alt+Space ตามด้วย M กดลูกศรลงเพื่อเลื่อนหน้าต่าง แล้วกด Enter

## Current scope

- Expo SDK 58 development build with React Native and strict TypeScript.
- Expo Router foundation with Home, Drive, Routes, History, and Profile placeholders.
- Shared light/dark design tokens and accessible screen components.
- Jest, React Native Testing Library, and Android Emulator verification workflow.

Tracking, GPS simulation, maps, persistence, route planning, road intelligence, automation, and AI are not implemented yet.

## Requirements

- Node.js 26.15.1 (`.nvmrc`; Expo requires Node >=22.13).
- JDK 17.
- Android Studio, Android SDK Platform 37, Build-Tools 37, platform-tools, emulator, and an API 37 x86_64 AVD.
- `JAVA_HOME` and `ANDROID_HOME` configured.

## Commands

```powershell
npm install --legacy-peer-deps
npm test -- --runInBand
npm run typecheck
npx expo-doctor
npm run android
```

On this Windows machine, Gradle requires `TEMP` and `TMP` to use the long-path directory `C:\Temp\roadmind-java`; the short-name temp path causes a Java loopback failure.

For the x86_64 emulator, run the native debug build from the repository root with the generated `android` directory present. The script quotes the dotted Gradle property to prevent a bare `-Pandroid` from shadowing the Android extension used by Expo Constants. It temporarily maps the project to an unused `R:` drive to shorten Ninja object paths.

```powershell
powershell -ExecutionPolicy Bypass -File scripts\build-android-debug.ps1
```

Add `-Offline` only after Gradle has cached the debug dependencies. With the injected ABI, install the test-only APK using `adb install -r -t android/app/build/intermediates/apk/debug/app-debug.apk`.

### Android signing and local data

The Expo plugin in `scripts/with-android-security.cjs` reinstates release signing and backup rules during Android generation. Check the generated project before building. Debug uses the development key. Release defaults to unsigned. For a distribution build, supply all four environment variables through a local secret manager in the build process only.

- `ROADMIND_RELEASE_STORE_FILE` holds the absolute path to the existing release keystore outside the repository.
- `ROADMIND_RELEASE_STORE_PASSWORD`, `ROADMIND_RELEASE_KEY_ALIAS` and `ROADMIND_RELEASE_KEY_PASSWORD` identify and unlock the release key.

Keep signing values out of shell history, Gradle properties, logs and Git. Use `android\gradlew.bat :app:assembleRelease` from the Android directory for the configured architectures. Verify the final APK with `apksigner verify --verbose --print-certs` against the expected release certificate. The x86_64 helper accepts `-Release` for emulator builds and `-IsolatedTest` for a separate unsigned `com.roadmind.app.isolated` release. These share an output directory. Check the package and signature before installation. Use a temporary test identity outside the project for isolated runtime tests only.

Android backup is disabled. Legacy rules cover API 24–30. Android 12 and newer have explicit cloud and device-transfer exclusions because some manufacturers permit transfers despite the application flag. The policy covers internal files, databases, preferences, external app files and device-protected stores. Manual export and import remain simulated in RM-25. [Android backup behavior](https://developer.android.com/identity/data/autobackup)

## Documentation

See [docs/README.md](docs/README.md) for canonical project records, the Phase 1 plan, and verification artifacts.

## Verification status

The Phase 2 native Android debug build and emulator smoke test passed. See [verification](docs/testing.md). Tracking, real GPS, background, Bluetooth and physical-device behavior remain NOT_TESTED.
