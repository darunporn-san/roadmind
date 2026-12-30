# RoadMind Roadmap

Phase 2 and Phase 3 are closed. Design Freeze is active. Phase 4 is authorized for synthetic tracking first. See the [checkpoint](overnight-audit/progress.md).

## Phase 2 UI order

The user reopened 2F. All five settings screens have functional and visual evidence. User approved the current implementation.

- 2G-1 — Hub, RM-26–29, point detail and provisional lesson viewer. Implementation and emulator checks recorded in [testing](testing.md). Visual approval received.
- 2G-2 — RM-30 destination, RM-31 parking and RM-32 rehearsal. Implemented and approved.
- 2G-3 — RM-33 departure, RM-34 cost and RM-35 progress. Authorized with 2G-2 pending. Implemented, compared and approved. See [testing](testing.md). The current lesson viewer is approved.

## Phase sequence and gates

| Phase | Deliverable | Entry dependency | Exit gate |
|---:|---|---|---|
| 0 | Requirements, feasibility, architecture, roadmap, decisions, test plan | User request | Documents complete; environment facts recorded; user approval required |
| 1 | RN/Expo development build, TypeScript, navigation shell, tokens, workflow | Phase 0 approval; JDK/SDK/emulator prerequisites | Clean install/build on emulator; lint/type/test commands verified; no feature scope |
| 2 | Dashboard, Drive, Routes, History, Profile shells and shared UI | Phase 1 | Accessible navigation/theme states; mock values labeled; UI tests |
| 3 | Location contracts, mock/replay providers, simulator, fixtures | Phase 2 | Deterministic scenarios and import tests; simulator uses production pipeline boundary |
| 4 | Tracking engine, foreground native location, live map, recovery state | Phase 3 | Lifecycle/GPS edge tests; emulator location verification; no background claim |
| 5 | SQLite, trip recording/history/detail/replay/export/import/recovery | Phase 4 | Migration/integration/crash-recovery tests; MVP acceptance review |
| 6 | Map matching, segments, visits, familiarity and road map | Phase 5 | Ambiguity/uncertainty tests; deterministic versioned rules; no competence claim |
| 7 | Search, alternatives, comparison, difficulty and fuel estimates | Phase 6; provider decision | Provider contract/offline/error tests; estimates and unknowns labeled |
| 8 | Road sequence, checkpoints, authorized imagery, nav deep links | Phase 7 | Licensing/attribution review; deep-link and unavailable-data tests |
| 9 | Background location, foreground service, Bluetooth/activity automation | Phase 5 minimum; Phase 1 physical-device plan | Emulator checks plus mandatory physical-device evidence before production claim |
| 10 | Notifications, voice, overlay/widget/quick settings | Relevant feature phases | OS/policy review, accessibility and distraction checks |
| 11 | Optional AI provider, summaries/explanations/insights/questions | Stable local data; explicit provider/privacy approval | Offline/core regression, redaction, token/cost controls, disable path |
| 12 | Physical-device verification and battery/reliability investigation | Feature complete candidate | Deferred checklist executed on representative real devices |
| 13 | Performance/security/regression/production config/APK/release docs | Phase 12 | Release acceptance gates and reproducible production build |

MVP = Phases 1–5. Road intelligence begins in Phase 6. Background tracking is Phase 9 and cannot be pulled into MVP without explicit re-planning and physical-device acceptance.

## Driving Preparation sequence · post-MVP

- **Phase 6** Build the local visit history and uncertainty rules needed for RM-35. Link progress to RM-11 once route identity is reliable.
- **Phase 7** Connect RM-17 to Driving Preparation. Add RM-26, RM-33 and RM-34 after route and estimate inputs are available. Test reproducible scores, missing inputs and partial costs.
- **Phase 8** Add RM-27–32 in the hub. Start with ordered checkpoints and rehearsal, then verified junction, destination, parking and imagery sources. Gate each source on coverage, rights and availability. No live lane guidance.
- **Phase 12** Verify supported behavior on physical devices before production claims.

Use the [registry](design/screen-registry.md) for design coverage. Visual Learning Detail has a provisional viewer and awaits a dedicated design review.

## Android Emulator setup plan (execute only in Phase 1)

### Current blockers

- Node/npm and Git are installed; nvm-windows exists but its default is Node 16.20.2.
- JDK/javac, Android Studio, Android SDK, `adb`, `emulator`, SDK Manager, and an AVD were not found.
- `ANDROID_HOME` and `JAVA_HOME` are not set and no SDK exists at `%LOCALAPPDATA%\Android\Sdk`.
- Windows hypervisor is present and VBS is running. Final emulator acceleration still requires `emulator -accel-check` after installation; do not disable security features merely to use an obsolete driver.

### Manual installation steps

1. Select and record a supported Node LTS. Prefer a version already available through nvm if compatible; otherwise the user installs Node 22 LTS or another Expo-supported LTS. Set it as active and verify `node --version` and `npm --version` in a new terminal.
2. Install Microsoft OpenJDK 17 (or another supported JDK 17 distribution) with `JAVA_HOME` configured. Verify `java -version`, `javac -version`, and `JAVA_HOME`.
3. Install Android Studio with Android SDK, Android Virtual Device, and command-line tools. Use the standard SDK location unless a deliberate path is documented.
4. In SDK Manager install Android SDK Platform 37 for Expo SDK 58, Sources for Android 37 if useful, a current Build-Tools, platform-tools, emulator, and command-line tools. Recheck requirements if the Expo SDK changes.
5. Set `ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk` and add `%LOCALAPPDATA%\Android\Sdk\platform-tools` plus the emulator directory to the user Path. Open a new terminal and verify `adb version`, `emulator -version`, and `sdkmanager --list` (filtered output).
6. Keep/use Windows Hypervisor Platform because a hypervisor is already active. Do not install deprecated HAXM or disable VBS/Core Isolation as a first response. Verify `emulator -accel-check`; use WHPX guidance if acceleration is unavailable.
7. Create a phone AVD using an x86_64 Google APIs image compatible with the target (API 35/36/37 availability depends on installed images). Use hardware graphics `auto`; software rendering is a diagnostic fallback, not equivalent performance evidence.
8. Boot the AVD, verify `adb devices`, and record AVD name, API, ABI, emulator version, RAM/disk settings, and acceleration result in `docs/testing.md` or the environment section of `docs/progress.md`.

### Phase 1 smoke test after approval

- Scaffold only the minimum Expo project, install only approved dependencies, and commit no generated secrets.
- Run Expo development-build prebuild/Gradle build, install on the AVD, and launch through the development client.
- Run `expo-doctor`, TypeScript, Jest, and a minimal native-module smoke test. MapLibre must be tested in the development build, not Expo Go.
- Record actual commands/results and update this plan if official requirements changed. Failure here blocks feature implementation.

## Cross-phase acceptance gates

A phase is complete only when:

- Its scoped functionality and acceptance criteria are implemented without pulling later-phase features forward.
- Relevant tests actually ran and raw results support the recorded verification level.
- Migrations/provider contracts/security/privacy impacts were reviewed where applicable.
- Known limitations and deferred physical-device checks are documented.
- `docs/progress.md` reflects the real state and only affected documents changed.
- No unresolved blocker is hidden and no production-readiness claim exceeds the evidence.

## Suggested implementation order inside MVP

1. Phase 1: reproducible environment and empty app shell.
2. Phase 2: design tokens, accessible navigation, honest empty/mock states.
3. Phase 3: provider contracts and deterministic simulator before native GPS.
4. Phase 4: pure tracking engine, persistence of active state, native foreground adapter and live map.
5. Phase 5: durable trip store, recovery, history/detail/replay/export/import, real dashboard queries.

This order proves the simulation/tracking boundary early and avoids building screens against fabricated permanent data models.
