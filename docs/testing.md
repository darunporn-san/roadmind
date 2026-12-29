# RoadMind Testing and Verification

Phase 2D, Phase 2C and Phase 2B evidence below. The original test plan follows.

## Phase 2D · RM-11–15 · READY_FOR_USER_APPROVAL

- Implementation — Mock Trip Summary, Trip Detail, Trip Replay, Monthly Report and development-only GPS Simulator UI. History opens detail and report. Drive and Active Trip stop open the first completed sample. Related trips open selected detail. Detail opens replay and summary. The simulator is accessible from development History and redirects to History in the release preview.
- Functional verification — TypeScript passed. Jest passed 16 tests in 5 suites. Verified stop → summary, History → detail → replay, timeline scrolling, replay seek, speed, play, pause and reset, monthly filtering, simulator scenario and status controls, speed, heading and reset. Checked the five existing Phase 2C routes. Simulator controls and status are local. Progress is manually adjustable.
- Android verification — RoadMind_API_37 emulator, 1080×2400, 420 dpi. Reused Phase 2C native APK with Expo Android bundle, aligned, signed and installed using the existing debug key. Checked release redirect and used development bundle for five-screen review. Restored System mode with Android night mode enabled. No physical-device testing.
- Visual verification — Compared all five Light captures with approved 03 panels. Reviewed Dark and System captures. [Screenshots](screenshots/phase-2d/) · [Comparisons](screenshots/phase-2d/comparison/). Android headers, shared icons, schematic maps and simplified pins replace reference chrome, custom symbols, street tiles and labels. Detail timeline and report learning card scroll below first viewport. Report filters fixed December sample by destination group. Simulator includes heading, accuracy and scenario selection. Sharing, saving routes, fullscreen and additional settings remain outside this phase.
- Data — src/shared/history/records.ts separates simulated TripPoint samples from projected TripSegment geometry. The 24 December samples total 428.5 km, 12 h 18 min, ฿1,229.30 fuel and ฿80 tolls. RM-11 uses the 34 km, 58 min fixture rather than the active preview’s 12.4 km. RM-04 retains its approved ฿1,840 illustration. No GPS, SQLite, map provider, tracking or simulation engine.
- User approval — Phase 2C explicitly approved for RM-06–10. Phase 2D visual approval pending for RM-11–15. Stop here for review before Phase 2E.

## Phase 2C · RM-06–10 · COMPLETED

- Implementation — Road Knowledge, Road Detail, Frequent Routes, Driving Expenses and Active Trip use simulated data. Home links to knowledge, frequent routes and expenses. Drive opens Active Trip. Related trips show a summary dialog. Full trip details and route preview are planned.
- Files — Five routes in src/app, src/shared/intelligence, shared TabStyle, DesignPreview, PreviewParts, root and tab layouts, tests/unit/intelligence.test.ts and navigation.test.tsx. Reused theme, glass, floating navigation, map assets, filters, metrics and speed gauge.
- Contracts — Trip, TripPoint, TripSegment, RoadSegment, RoadVisit, RoadFamiliarity, FrequentRoute, FrequentRouteTrip, TripExpense and SavedPlace. Raw GPS and matched records are separate types. Future storage needs SQLite, real matching and provider inputs. No live tracking.
- Functional verification — TypeScript passed. Jest passed 14 tests in 4 suites. Verified road search and filters, route variants and selection, back navigation, trip summaries, shared pause/resume/stop/restart and all five core tabs. Monthly 428.5 km at 12.2 km/L and ฿35/L gives ฿1,229.30 fuel plus ฿80 mock tolls. Today ฿137.54, seven days ฿407.05. All estimates. Phase 2B Home and History retain their original ฿1,840 sample.
- Emulator verification — RoadMind_API_37, 1080×2400 at 420 dpi. All five screens reviewed in Light, Dark and System. Restored night mode. Gradle native rebuild hit a Windows header path limit. Built the release JS bundle, reused the Phase 2B APK native libraries, aligned, signed and verified the local test APK and installed it. No physical-device testing.
- Visual verification — [Screenshots](screenshots/phase-2c/) and [comparisons](screenshots/phase-2c/comparison/). Crops in design/crops. Maps are schematic. No detailed road tiles, location imagery or custom fuel illustration. Smaller type, simplified controls, back headers, mock counts and calculated charts differ from 02. Related history scrolls below the first viewport.
- User approval — Explicit visual approval received from the user for RM-06 through RM-10 on 2026-12-29. Phase 2C complete. Phase 2D authorized.

## Phase 2B · 2026-12-29 · APPROVED

- Implementation — RM-01–05 use existing mock screens in all builds. Removed the development-only tab gates. Drive uses map-first guidance and a zero-speed gauge. Profile uses a theme modal. Other settings remain planned.
- Functional verification — TypeScript passed. Jest passed 11 tests in 3 suites. Verified five tabs, Home to Drive, pause/resume/stop/restart, route filters, card selection, endpoint swap and history filters. Easy and Familiar share a mock route. Month and All share the December dataset.
- Emulator verification — Standalone x86_64 release APK, com.roadmind.app, RoadMind_API_37 at 1080×2400, 420 dpi. Light, Dark and System switched without restart. Restored Android night mode.
- Visual verification — Reviewed Thai text, icons, navigation, safe areas, map, glass and cards against 01 and 05. [Screenshots](screenshots/phase-2b-final/) and [comparisons](screenshots/phase-2b-final/comparison/). Schematic maps, outline car, teal bars, smaller type and icons, simplified Drive controls and modal appearance selector remain. No standalone vehicle photograph or detailed road tiles.
- User approval — Explicitly approved RM-01 through RM-05 in this conversation. Phase 2C authorized.

## Evidence policy

| Level | Evidence required |
|---|---|
| `NOT_TESTED` | No qualifying execution yet |
| `MOCK_VERIFIED` | Deterministic mocked provider/contract behavior passed; no real native claim |
| `UNIT_TEST_VERIFIED` | Relevant unit tests passed on the changed logic |
| `INTEGRATION_VERIFIED` | Real local integration such as SQLite/filesystem/provider composition passed, with external services controlled |
| `EMULATOR_VERIFIED` | Actual Android development build and scenario executed on a recorded AVD |
| `PHYSICAL_DEVICE_VERIFIED` | Actual scenario passed on a recorded physical device/build; required for real-world production claims |

A higher label does not replace applicable lower-level tests. Jest's `jest-expo` preset mocks Expo native code, so Jest success is not emulator or physical-device evidence. Emulator GPS simulation is not real GPS evidence. Record commands, date, build/commit, environment, result, and limitations. Never convert a skipped/deferred test into a pass.

## Test strategy by layer

1. **Pure unit tests (every relevant change):** tracking state machine, sampling/filter policy, distance/duration, statistics, scoring, familiarity, fuel estimates, import validation, permissions state mapping, redaction, and formatting.
2. **Component tests:** React Native Testing Library for user-visible states and interactions; avoid snapshot-only coverage. Include accessibility labels, theme, empty/error/denied states, and Thai/English string expansion where implemented.
3. **Integration tests:** real SQLite test database, migrations/upgrades/rollbacks where supported, transactions, repositories, active-trip recovery, export/import round trips, provider composition, and offline behavior. No production personal database.
4. **Deterministic simulation tests:** fixed timestamps/fixtures through the same engine as native samples; 1x/2x/5x/10x replay changes scheduling only, not calculated results.
5. **Android Emulator tests:** development-build launch, ADB simulated location, permission denial/revocation, process recreation, offline mode, map rendering, notification/service behavior when implemented, and performance smoke checks.
6. **End-to-end tests:** add Maestro only when critical flows stabilize; cover start/pause/resume/stop, save/reopen, history/detail/replay, delete confirmation, and export/import. E2E does not replace unit/integration tests.
7. **Physical-device tests:** required for real GPS, road matching, background/screen-off reliability, OEM restrictions, Bluetooth/activity, battery, voice, and real-world performance.

Run changed tests first. Run broader regression at phase boundaries, dependency upgrades, schema changes, and release candidates. Documentation-only changes do not require the full app suite. Tests must not call public OSM/Nominatim/OSRM services; use contract fixtures and mocked HTTP.

## Required deterministic fixture matrix

| Area | Minimum scenarios | Expected assertions |
|---|---|---|
| Lifecycle | Start, pause, resume, stop, repeated commands, process recreation | Valid state, no duplicate trip/samples, honest recovery state |
| Normal motion | City/highway routes with known coordinates/timestamps | Distance/duration/polyline within documented tolerance |
| Stationary | Accuracy drift while stopped | No meaningful false distance under configured policy; raw samples retained |
| Duplicates | Identical timestamp/coordinates and repeated sequence | Idempotent ingestion and stable totals |
| GPS jump | Impossible speed/teleport/return | Flag/reject according to policy; no silent fabricated segment |
| Low accuracy | Accuracy above threshold, then recovery | Quality state and conservative processing |
| Signal loss | Gap, stale last-known, permission revocation | Gap explicit; no interpolation presented as measured GPS |
| Timing | Out-of-order samples, clock changes, accelerated replay | Deterministic ordering policy; no negative duration |
| Offline | Airplane mode throughout trip | Local recording/history/replay work; provider failure isolated |
| Interruption | Crash/restart during active and paused trip | Transactional recovery and user-visible interrupted state |
| Import | Valid/invalid GPX, GeoJSON, JSON; malicious oversized input | Schema errors, no partial import, no code/path execution |
| Roads | Parallel, elevated/ground, highway/frontage, unnamed/ambiguous | Uncertainty retained; no forced nearest-road claim |
| Routes | No route, alternatives, missing toll/traffic, provider timeout | Deterministic ranking; unknown fields labeled; no per-sample calls |
| Database | Empty create, each upgrade, FK violation, migration interruption | No destructive drift or partial migration; expected data preserved |
| Privacy | Logs, export, AI-disabled default, provider payloads | No sensitive coordinate logs or default external AI transmission |

Fixtures are synthetic and labeled. Store expected values independently of the implementation formula where practical. Include source/license metadata for any real-road fixture; do not copy restricted imagery or map data.

## Phase-specific verification

- **Phase 1:** environment versions, reproducible install/build, development-build launch, `expo-doctor`, typecheck, unit test, native MapLibre smoke test if selected.
- **Phase 2:** navigation/component states, dark/light, accessibility and mock-label checks.
- **Phase 3:** mock/replay parity, deterministic fixture matrix, GPX/GeoJSON/JSON import, production exclusion of simulator.
- **Phase 4:** real native foreground adapter with emulator location, permission denial, low accuracy/signal loss, process recreation, live-map correctness, offline trip.
- **Phase 5:** real SQLite integration, migrations, transactional sample batches, history/detail/replay consistency, export/import, deletion and interrupted recovery.
- **Phase 6+:** map-matching ambiguity, road-count correctness, route scoring/provider failures, imagery licensing, automation false triggers, AI-off regression.

## Deferred physical-device tests — NOT_TESTED

Do not mark any item passed until executed on a physical Android device. Record device model, Android/OEM version, build, GPS conditions, battery settings, and evidence.

- [ ] Real GPS accuracy, drift, tunnel/urban-canyon loss, and recovery.
- [ ] Real road map matching, including parallel/elevated/frontage roads and unnamed roads.
- [ ] Screen-off tracking and foreground-service notification behavior.
- [ ] Background permission flow and behavior across supported Android versions.
- [ ] Process death/relaunch and force-stop behavior; verify limitations are explained.
- [ ] OEM battery optimization/autostart restrictions and user guidance.
- [ ] Bluetooth vehicle connection/disconnection and automatic trip start/stop.
- [ ] Activity-recognition false triggers, duplicate trips, and manual fallback.
- [ ] Battery consumption during representative short and long trips.
- [ ] Long-duration tracking, storage growth, thermal/performance behavior.
- [ ] Voice announcement timing/audibility and distraction assessment.
- [ ] Real-world offline behavior and provider switching.
- [ ] Export/import and backup restoration on a separate install.
- [ ] Representative real-world driving route replay and statistics sanity checks.

## Phase 0 verification performed

- Workspace inspection: directory empty; no `CLAUDE.md`, docs, source, or Git metadata.
- Read-only shell checks: Node/npm/Git/VS Code found; Java/JDK/Android tools not found.
- Windows/hardware inspection: Windows 11 Pro build 26300, 47.7 GB RAM, C: 279.5 GB free, hypervisor present.
- Official documentation consulted for current Expo/RN/Node/Android/MapLibre/OSM/OSRM/Nominatim compatibility and policies.
- No installation, app execution, emulator execution, unit test, or physical-device test was performed.
## Phase 2A visual redesign · 2026-12-29

TypeScript passed. Jest passed 11 tests across 3 suites, including tab navigation, theme and solid contrast pairs. Pixel 7 API 37.0 Expo Go on Windows, 1080×2400 at 420 dpi, default font and gesture navigation. Visually checked all five light previews, the circular speed gauge, three comparison paths and three history rows, Thai text, icons, bottom clearance, dark Home and opaque Home. Tapped layers to switch modes. At 840×1560 (320 dp) the first label was truncated. Reduced navigation margins and label size, removed metric icons at compact widths and verified all five labels and the last route after scrolling. Restored physical resolution and light mode.

Evidence in screenshots/phase-2a-redesign/. Touch sizes checked in styles. Native release, older API fallback, enlarged fonts, physical devices, measured pixel equivalence and contrast over arbitrary maps remain unverified.