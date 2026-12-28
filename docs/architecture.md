# RoadMind Architecture

Status: Phase 0 proposal, 2026-12-28. No stack has been installed or application code built.

## Technology evaluation

### Recommended: Expo development build

| Component | Proposed choice | Compatibility / reason |
|---|---|---|
| Runtime | React Native 0.88 + React 19.3.0 via Expo SDK 58.0.0 | Official SDK 58 compatibility row; Android 7+, compile SDK 37, target SDK 36 |
| Language | TypeScript, strict settings to be verified | Required project direction; typed routes/domain models |
| App shell | Expo SDK 58 + `expo-dev-client` | Supports project-specific native code/configuration; rebuild when native dependencies change |
| Navigation | Expo Router | File-based navigation and typed routes; Android-first tabs/stacks |
| State | Local React state first; Zustand only when shared client state is demonstrated | Avoid global-state and dependency overhead |
| Styling | Lightweight shared tokens/components; NativeWind only after a Phase 1 comparison | No styling dependency is needed for Phase 0 |
| Local data | Expo SQLite (`expo-sqlite`, SDK 58 reference package about 58.0.20) | Async relational API, transactions, Android support; migrations owned by RoadMind |
| Location | `expo-location` + `expo-task-manager` only when background phase begins | Foreground watch in MVP; background task requires development build and permissions |
| Maps | `@maplibre/maplibre-react-native` + compliant raster/vector tile provider | MIT renderer, Expo config plugin, requires development build; not Expo Go |
| Routing/geocoding | Provider interfaces; OSRM/Valhalla/Nominatim candidates, no unconditional public endpoint | Public demo limits and provider terms make production selection a separate decision |
| Speech | `expo-speech` when voice phase begins | Optional, local platform TTS where practical |
| Tests | Jest 30, `jest-expo`, React Native Testing Library 14+, later Maestro and Android Emulator | SDK 58 requires Jest 30; Jest mocks native layer, so native/emulator evidence is separate |
| Build/dev | npm with committed lockfile, Expo CLI/prebuild as needed, Android Studio/Gradle | No dependency or SDK installation in Phase 0 |

Node: Expo SDK 58 requires Node 22.13.x or newer. Use a supported patched LTS and record the exact version in Phase 1. Candidate is installed Node 26.15.1 LTS if all tooling accepts it; Node 22 LTS is the conservative fallback. Node 16.20.2 is incompatible; Node 26.13.0 must not be assumed compatible merely because it is newer.

JDK/SDK: JDK 17, Android Studio, SDK Platform 37, at least one Build-Tools release, platform-tools/ADB, emulator, command-line tools, and an x86_64 AVD. Exact package versions must be rechecked when installed.

### Alternatives considered

1. **Expo development build (recommended).** Best fit for native maps/location/SQLite while retaining Expo tooling and one codebase. Tradeoff: native rebuilds and toolchain setup; Expo Go cannot verify all features.
2. **Bare React Native CLI.** Maximum native control and no Expo runtime dependency, but more manual Android/iOS configuration and upgrade work. It does not remove JDK/SDK requirements and adds complexity before product value is proven.
3. **Expo Go only.** Fastest initial UI prototype, but unsuitable as the main path because MapLibre is unsupported and Android background/foreground location behavior is limited. It would force a later workflow migration and cannot satisfy native verification.

## Architecture boundaries

Use a pragmatic feature-based modular monolith. Do not create empty folders for future features.

```text
src/
  app/                    # Expo Router layouts/routes only
  features/
    dashboard/            # Phase 2+
    tracking/             # Phase 3/4: engine, state, simulator UI integration
    trips/                # Phase 5: history/detail/replay/export
    roads/                # Phase 6+
    routes/               # Phase 7/8+
    profile/              # settings consumers
    automation/           # Phase 9+
    simulator/            # development-only controls/import/fixtures
    ai-coach/             # Phase 11+, optional
  shared/
    components/ hooks/ types/ utils/ constants/
  core/
    database/             # connection, migrations, transactions, repositories
    providers/            # cross-feature contracts only
    location/             # provider contracts and native/mock/replay implementations
    permissions/ config/
  native/                 # isolated native modules if required
tests/
  unit/ integration/ fixtures/
```

Dependency direction: routes/UI → feature application services/hooks → domain logic/repositories → provider/database interfaces. Domain logic must not import React, Expo Router, or UI. Infrastructure implements interfaces; features receive dependencies through constructors/factories or a small composition root. Avoid a general-purpose DI framework.

Provider interfaces are introduced only with their feature:

- MVP: `LocationProvider` (`Mock`, `Replay`, `Native`), clock/scheduler where needed for deterministic tests.
- Later: `MapProvider`, `MapMatchingProvider`, `RoutingProvider`, `GeocodingProvider`, `StreetImageryProvider`, `TrafficProvider`, `BluetoothProvider`, `ActivityRecognitionProvider`, `BackgroundTrackingProvider`, `VoiceProvider`, `AIProvider`.
- Provider results carry source, timestamp, quality/availability, and explicit unsupported/unknown states. No silent substitution of fabricated data.

## Tracking and GPS simulation design

Both simulated and real samples enter one pipeline:

```text
Mock/Replay/Native LocationProvider
  → normalized LocationSample
  → validation and quality classification
  → duplicate/jump/stationary policy
  → TrackingEngine state machine
  → distance/elapsed/live-route calculations
  → active-trip persistence + processed outputs
  → UI/map subscribers
```

`LocationSample` preserves source timestamp, latitude/longitude, optional accuracy, speed, heading, and provider metadata. Missing optional values remain null/unknown. Raw input is append-only; filtering decisions and derived values are separate so replay and algorithm changes remain auditable.

Tracking states: `idle → recording ⇄ paused → stopped`, plus `interrupted/recovering`. Start/stop commands are idempotent. Persist active trip ID/state and last processed sample transactionally. On ordinary process recreation, recover into an explicit interrupted/paused state rather than pretending continuous coverage. Force-stop recovery is not guaranteed.

Simulator requirements:

- Development-only route/screen and build-time exclusion from production.
- Manual coordinates; speed, heading, accuracy, interval, and clock controls.
- Start/pause/resume/stop/reset; deterministic seeded fixtures where randomness exists.
- Route replay at 1x/2x/5x/10x using recorded timestamps or configured timing.
- GPX, GeoJSON, and documented JSON import with schema validation and clear errors.
- Scenarios: normal/city/highway, congestion/stop-go, wrong turn/deviation/U-turn, stationary, GPS loss/low accuracy/jump/duplicates, offline/restart/interruption, long distance, parallel roads, highway/frontage, elevated/ground roads.
- Mock and replay samples are labeled by source in diagnostics/export; production UI must not present them as real GPS.

The simulator may accelerate time, but the tracking engine receives the same normalized samples and uses the same state transitions/calculations as native tracking. Tests use a fake clock and fixed fixtures; no business-logic duplicate is allowed.

## Persistence and Database Design Proposal

Use one app-private SQLite database with foreign keys enabled, WAL where supported, UTC timestamps, SI units internally, and explicit schema migrations. Use transactions for sample batches, trip state transitions, import, and derived updates. Keep UI-facing queries indexed and async.

Create tables only when their phase needs them:

| Table | Phase | Purpose and important fields |
|---|---:|---|
| `schema_migrations` | 1/5 | Version, checksum/name, applied timestamp; migration runner owns this table |
| `trips` | 5 | UUID/id, start/end timestamps, state, source, distance, duration, processing version, created/updated timestamps |
| `gps_samples` | 5 | Trip FK, sequence, captured timestamp, latitude/longitude, nullable accuracy/speed/heading, source, quality flags; unique `(trip_id, sequence)` |
| `trip_road_segments` | 6 | Trip/road FK, matched distance, first/last sample sequence, confidence/uncertainty, algorithm version |
| `road_segments` | 6 | Stable provider/source identity, geometry reference, nullable name/type, metadata version; no invented names |
| `road_visits` | 6 | Road FK, trip FK, visit timing/distance and uniqueness rule; derived from trip-road data |
| `saved_routes` | 7 | Origin/destination/waypoints, provider route reference/geometry, distance/duration, options, created timestamp |
| `route_checkpoints` | 8 | Saved-route FK, ordered type/location/description, source and verification metadata |
| `driving_profiles` | 7/8 | Local preferences, road/route/fuel/voice options; only fields with implemented consumers |
| `vehicles` | 7 | Name, fuel type/consumption and units if fuel estimation is implemented |
| `automation_rules` | 9 | Enabled state, trigger configuration, debounce/safety constraints, last state; no secrets in plaintext logs |
| `app_settings` | 1/2 | Typed key/value or columns for units, theme, locale, sampling and simulator preferences |
| `provider_cache` | 6+ | Provider, normalized cache key, response/metadata, fetched/expiry timestamps, attribution/license constraints |

Indexes: `gps_samples(trip_id, captured_at)`, `trips(started_at)`, `trips(state)`, `trip_road_segments(road_id, trip_id)`, `road_visits(road_id, visited_at)`, `saved_routes(created_at)`, and provider-cache expiry. Validate actual query plans before adding more.

Migration policy:

- Forward-only, ordered, versioned migrations; each migration runs in a transaction where SQLite permits.
- Never edit an applied migration. Destructive schema/data changes require explicit user approval and a tested export/backup path.
- Test empty database creation, every upgrade path, interrupted migration behavior, foreign keys, and data preservation.
- Raw samples are not overwritten by reprocessing; derived records carry algorithm/processing version and can be rebuilt.
- Export uses a documented versioned JSON format plus metadata/checksum; import validates schema before a transaction and reports conflicts. GPX export may be offered separately.
- Retention is user-controlled. Trip deletion cascades only documented owned records and requires confirmation; no hidden cloud copy is implied.
- Encryption at rest is not assumed in MVP. SQLCipher can be evaluated later, but key management and Expo Go limitations must be resolved; app-private storage is not a substitute for device compromise protection.

## External provider comparison and cost controls

| Capability | Candidate | Verified limitation | RoadMind policy |
|---|---|---|---|
| Map rendering | MapLibre React Native | Renderer only; native library, not Expo Go; SDK 58 package compatibility still needs a build smoke test | Use replaceable map component/provider; defer final package pin to Phase 1 |
| Map data/tiles | OpenStreetMap-compatible provider | OSM data is ODbL; public `tile.openstreetmap.org` is best-effort/no SLA, forbids bulk/offline prefetching, requires cache and attribution | Interactive/modest cache only within policy; no production or offline dependence without a provider whose terms allow it |
| Routing | OSRM demo / self-hosted OSRM / Valhalla or hosted provider | OSRM demo is reasonable non-commercial use, max 1 request/s, no uptime/latency/data guarantee | No per-sample calls; on-demand route requests only, cache per terms, production selection requires approval |
| Geocoding | Nominatim public / self-hosted / third-party | Public service max 1 request/s aggregate, no autocomplete, caching required, provider must be switchable | Explicit user search only, debounce/throttle, cache, no grid/bulk queries; production provider decision deferred |
| Street imagery | Mapillary or other authorized source | Coverage, licensing, attribution, caching and API terms require feature-specific review | No scraping or unauthorized imagery; unavailable means not shown |
| Traffic/tolls | No approved provider | Public real-time/toll data is not assumed free or complete | Show unknown/unavailable; never invent values |
| Voice | Platform TTS through Expo Speech | Device/engine behavior varies | Optional and configurable; physical-device check before production claim |
| AI | Optional future provider | External transmission, token cost and privacy risk | Disabled by default; deterministic features never depend on it |

Cost baseline: 0 THB recurring infrastructure for local MVP development. A Windows PC, Android Emulator, local SQLite, mock/replay providers, and user-triggered compliant public services do not require a RoadMind backend. This is not a guarantee of free production map/routing capacity. Any hosted provider, tile server, API key with charges, or self-hosting cost requires a separate comparison and user approval. Self-hosting has non-zero compute/operations cost even when software is open source.

Required map attribution must be visible and provider-compliant. Cache only as terms permit; OSM public tiles require respecting cache headers (or at least seven days if headers cannot be interpreted) and prohibit offline pre-seeding. Nominatim results must be cached and identified with an app-specific User-Agent/Referer. Public endpoints are development/evaluation candidates, not guaranteed production infrastructure.

## Security and privacy boundaries

- App-private local storage by default; no analytics SDK or account requirement.
- Ask foreground location only when the user starts a relevant flow; background permission is a separate Phase 9 request with an explanation.
- Logs use event codes and redacted diagnostics, never raw coordinate streams or exported personal data.
- Provider requests contain only required search/route parameters and the minimum practical coordinate precision.
- Deep links/export/share are user initiated. Validate all imported files and treat them as untrusted input.
- Development simulator/provider overrides are compile-time or build-profile gated, not merely hidden buttons.
- No claim of lane-level accuracy, guaranteed background tracking, or safety-critical guidance.