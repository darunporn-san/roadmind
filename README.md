# RoadMind

Personal, local-first driving companion for beginner drivers. Android is the primary target. This repository currently contains the Phase 1 foundation only.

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
