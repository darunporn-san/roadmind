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

## Documentation

See [docs/README.md](docs/README.md) for canonical project records, the Phase 1 plan, and verification artifacts.

## Verification status

Phase 1 unit tests and static checks pass. Android native build/emulator verification is in progress and will not be reported as passed until observed. All tracking, real GPS, background, Bluetooth, and physical-device behavior remains NOT_TESTED."# roadmind" 
