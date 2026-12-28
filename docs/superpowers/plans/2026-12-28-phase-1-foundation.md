# Phase 1 Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish a reproducible local Android toolchain and a minimal Expo SDK 58 development-build app with strict TypeScript, Expo Router, shared design tokens, navigation placeholders, and a verified test/build workflow.

**Architecture:** Install JDK 17 and Android Studio/SDK locally, pin a supported Node LTS, and scaffold one Expo application in the repository root. Keep route files thin, theme values in shared tokens, and tests beside source; defer all product features and native integrations not needed to prove the foundation.

**Tech Stack:** Expo SDK 58, React Native 0.88, React 19.3.0, TypeScript, Expo Router, expo-dev-client, Jest 30, jest-expo, React Native Testing Library, JDK 17, Android SDK 37, Android Emulator.

**Spec:** `docs/architecture.md`, `docs/roadmap.md`, `docs/requirements.md`, `docs/testing.md`.

## Global Constraints

- Phase 1 only: no tracking engine, GPS provider, simulator, map screen, database, Phase 2 screens, background service, AI, backend, paid service, or cloud resource.
- One Android-first React Native/TypeScript codebase; no temporary web application and no `--web` verification.
- Node must be a supported LTS satisfying Expo SDK 58's Node >=22.13.x requirement; pin via `.nvmrc` and `package.json#engines`.
- Use JDK 17, Android SDK Platform 37, Build-Tools, platform-tools, emulator, command-line tools, and an x86_64 AVD.
- Use npm and the committed lockfile. Do not add NativeWind, Zustand, SQLite, MapLibre, or other deferred dependencies in Phase 1.
- Navigation placeholders must be honest and non-interactive where product behavior is not implemented; do not show fabricated statistics.
- Theme tokens must support light/dark, accessible contrast, large touch targets, and Thai/English string readiness without adding an i18n dependency.
- No secrets, analytics, precise-location logging, production simulator access, commits, pushes, or production-readiness claims.
- No destructive migration, broad refactor, or unrelated cleanup.

## Review Focus

- Unsupported Node accidentally selected by a new shell: `.nvmrc`, `engines`, and documented activation must agree; verify with `node --version`.
- Theme behavior differing between system light/dark modes: `useColorScheme` must select the matching tokens; component tests cover both schemes.
- Route shell rendering blank or inaccessible navigation on small screens: render test must find the app title and all five primary destinations with accessible tab labels.
- Accidental inclusion of deferred native dependencies: inspect direct dependencies and native build output; only foundation packages are allowed.
- Emulator launch appearing successful while JavaScript fails: capture filtered logcat and verify the rendered accessibility tree, not just process/APK presence.

---

### Task 1: Reproducible local toolchain

**Files:**
- Create: `.nvmrc`
- Modify: `docs/progress.md`, `docs/testing.md`

**Interfaces:**
- Consumes: approved Phase 0 toolchain plan.
- Produces: `node`, `npm`, `java`, `javac`, `adb`, `emulator`, `sdkmanager`; `JAVA_HOME`, `ANDROID_HOME`, user Path entries, and an AVD named `RoadMind_API_37`.

- [ ] **Step 1: Select Node 26.15.1 LTS and verify it directly**

Run nvm-windows to activate 26.15.1 before relying on PATH. Expected: `node --version` prints `v26.15.1`; `npm --version` prints its bundled npm version. If Expo tooling rejects Node 26, install/activate Node 22 LTS and update this plan before scaffolding.

- [ ] **Step 2: Install Microsoft OpenJDK 17 and Android Studio**

Use `winget install --exact --id Microsoft.OpenJDK.17` and `winget install --exact --id Google.AndroidStudio` with source/license agreements accepted. Do not install HAXM. Keep Windows Hypervisor Platform/VBS enabled.

- [ ] **Step 3: Install required SDK packages and configure user environment**

From Android Studio SDK Manager or `sdkmanager`, install `platform-tools`, `platforms;android-37`, `build-tools;37.0.0`, `emulator`, and `cmdline-tools;latest`. Set `JAVA_HOME` to JDK 17 and `ANDROID_HOME` to `%LOCALAPPDATA%\Android\Sdk`; add platform-tools and emulator to user Path.

- [ ] **Step 4: Create and verify the emulator**

Create `RoadMind_API_37` using an installed x86_64 Google APIs image, phone profile, hardware graphics `auto`, 4 GB RAM and 4 GB VM heap where supported. Run `emulator -accel-check`, boot it, and verify `adb devices` reports `emulator-5554 device`.

- [ ] **Step 5: Record actual versions and evidence**

Capture exact Node/npm/JDK/Android Studio/SDK/Build-Tools/platform-tools/emulator/AVD versions, RAM/disk settings, and acceleration result. Do not mark Phase 1 complete yet.

### Task 2: Minimal Expo development-build scaffold

**Files:**
- Create: `package.json`, `package-lock.json`, `app.json`, `tsconfig.json`, `.gitignore`, `.nvmrc`
- Create: `src/app/_layout.tsx`, `src/app/index.tsx`

**Interfaces:**
- Consumes: verified Task 1 toolchain.
- Produces: `npm run start`, `npm run android`, `npm run typecheck`, `npm test`, Expo development client, typed routes.

- [ ] **Step 1: Scaffold into the existing repository without replacing planning files**

Create the Expo SDK 58 TypeScript app in a temporary sibling directory, then move only application/config files into the repository. Use app name `RoadMind`, slug `roadmind`, scheme `roadmind`, Android package `com.roadmind.app`, and no account-specific owner/project ID.

- [ ] **Step 2: Install only foundation dependencies**

Use `npx expo install` for Expo-compatible versions of `expo-router`, `expo-dev-client`, `expo-status-bar`, `react-native-safe-area-context`, `react-native-screens`, `expo-linking`, and `expo-constants`. Install `jest-expo`, `jest`, `@types/jest`, and `@testing-library/react-native` as development dependencies. Do not install deferred product dependencies.

- [ ] **Step 3: Configure scripts, strict TypeScript, and typed routes**

Set `main` to `expo-router/entry`, `experiments.typedRoutes` to true, `newArchEnabled` to the SDK default unless a verified defect requires otherwise, and `userInterfaceStyle` to `automatic`. Add `typecheck: tsc --noEmit`, `test: jest`, `test:watch: jest --watchAll`, and `android: expo run:android`.

- [ ] **Step 4: Verify scaffold before customization**

Run `npm run typecheck`, `npx expo-doctor`, and `npx expo config --type public` with sensitive values filtered. Expected: typecheck/doctor pass and config identifies Expo SDK 58 with Android package `com.roadmind.app`.

### Task 3: Shared design tokens and accessible navigation shell

**Files:**
- Create: `src/shared/theme/tokens.ts`
- Create: `src/shared/theme/useAppTheme.ts`
- Create: `src/shared/components/Screen.tsx`
- Create: `src/shared/components/FoundationPlaceholder.tsx`
- Create: `src/app/(tabs)/_layout.tsx`
- Create: `src/app/(tabs)/index.tsx`, `drive.tsx`, `routes.tsx`, `history.tsx`, `profile.tsx`
- Modify: `src/app/_layout.tsx`
- Delete: replaced scaffold demo routes/components/assets only after confirming they are unused

**Interfaces:**
- Produces: `lightTheme`/`darkTheme` token objects with `colors`, `spacing`, `typography`, `radius`, `touchTarget`; `useAppTheme(): Theme`; `Screen` and `FoundationPlaceholder` components; five tab routes titled Home, Drive, Routes, History, Profile.

- [ ] **Step 1: Write failing theme tests**

Create `src/shared/theme/tokens.test.ts` asserting both themes define distinct background/text colors, minimum touch target >=48, spacing scale values `[4,8,12,16,24,32]`, and readable text/background contrast >=4.5:1 for primary text. Run `npm test -- tokens.test.ts`; expected FAIL because tokens do not exist.

- [ ] **Step 2: Implement tokens and theme selection**

Implement the smallest token module and `useAppTheme` using React Native `useColorScheme`. Use non-gradient solid colors, system fonts, 48dp minimum touch target, and no new dependency. Run the theme test; expected PASS.

- [ ] **Step 3: Write failing shell tests**

Create `src/app/(tabs)/navigation.test.tsx` using React Native Testing Library. Mock Expo Router only if required; assert the root layout renders a tab navigator with five accessible destinations named Home, Drive, Routes, History, Profile and that Home displays `RoadMind` plus `Foundation ready` without fabricated driving statistics. Run the test; expected FAIL.

- [ ] **Step 4: Implement thin routes and shared components**

Implement a root `SafeAreaProvider`/theme-aware stack, five tabs with text labels and accessible roles, and shared `Screen` and `FoundationPlaceholder` components. Each route may show only its name and a short future-purpose statement. No button may pretend to start tracking or navigate to an unavailable feature.

- [ ] **Step 5: Add development-only foundation diagnostics**

Show app version/build profile and `Phase 1 foundation` only in `__DEV__`; do not include simulator UI or provider controls. Ensure production configuration has no diagnostics screen.

- [ ] **Step 6: Run shell tests and static checks**

Run focused tests, `npm test -- --runInBand`, `npm run typecheck`, and `npx expo-doctor`. Expected: all pass with zero TypeScript errors.

### Task 4: Android build and emulator verification

**Files:**
- Modify: `docs/testing.md`, `docs/progress.md`, `docs/architecture.md`, `docs/decisions.md`, `docs/roadmap.md`
- Create: `docs/verification/phase-1-emulator.md` only if raw evidence needs a separate artifact; otherwise keep results in `docs/testing.md`

**Interfaces:**
- Consumes: Task 3 application and Task 1 emulator.
- Produces: emulator-installed development build with actual evidence and reproducible commands.

- [ ] **Step 1: Build the Android development client**

Run `npm run android -- --no-install` if supported, otherwise `npx expo run:android`. Expected: Gradle build succeeds, APK installs on `RoadMind_API_37`, Metro starts, and the development build opens without Expo Go.

- [ ] **Step 2: Verify the rendered UI and navigation**

Use ADB accessibility/UI inspection and screenshots only as supporting evidence. Tap all five tabs; assert labels/placeholders render, no red-box error appears, and dark-mode switching applies the alternate theme. Capture filtered logcat for fatal JavaScript/native exceptions.

- [ ] **Step 3: Verify development-build identity and offline launch**

Confirm package `com.roadmind.app`, development-client presence, and that the bundled foundation screen can relaunch in airplane mode after the initial bundle is available. This does not verify tracking/offline trip behavior.

- [ ] **Step 4: Record actual results**

Record exact commands/results and set only achieved levels: `UNIT_TEST_VERIFIED` for logic/components, `INTEGRATION_VERIFIED` only for real integration tests that ran, and `EMULATOR_VERIFIED` for the app shell/navigation. Keep all Phase 2+ features `NOT_TESTED`.

### Task 5: Phase 1 closeout

**Files:**
- Modify: `CLAUDE.md`, `docs/progress.md`, `docs/architecture.md`, `docs/decisions.md`, `docs/roadmap.md`, `docs/testing.md`

**Interfaces:**
- Consumes: verified artifacts and test results from Tasks 1–4.
- Produces: accurate current-state documentation and a Phase 1 handoff.

- [ ] **Step 1: Run final targeted checks**

Run `npm test -- --runInBand`, `npm run typecheck`, `npx expo-doctor`, and `npx expo config --type public`; confirm no deferred direct dependencies and no generated secrets. Record exact pass/fail results.

- [ ] **Step 2: Update documentation without duplicating it**

Replace proposed environment facts with actual versions; update Phase 1 status, file list, commands, verification evidence, limitations, and next Phase 2 gate. Keep CLAUDE.md concise and physical-device tests deferred.

- [ ] **Step 3: Review workspace scope**

List root/source/test files and direct dependencies. Confirm only foundation files and docs exist; no tracking/simulator/map/database/Phase 2 feature implementation, no commit, and no push.

- [ ] **Step 4: Report Phase 1 completion conditionally**

Report emulator-verified foundation only. State that real GPS/background/Bluetooth/physical-device behavior remains NOT_TESTED and wait for explicit Phase 2 approval.