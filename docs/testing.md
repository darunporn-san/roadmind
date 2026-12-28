# RoadMind Testing and Verification

Status: Phase 0 plan. No application tests exist or have run. All features are `NOT_TESTED`.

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