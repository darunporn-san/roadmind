# RoadMind Requirements

Phase 2A design coverage. See the registry for mock previews and implementation status.

## Product intent

RoadMind is a personal driving companion for beginner drivers. It helps them understand and learn road networks, prepare routes, record trips, revisit driving history, and build transparent road familiarity. It complements navigation apps; MVP does not provide turn-by-turn navigation, safety-critical instructions, or claims of driving competence.

Primary user value:

1. Record where and when the user drove without requiring an account or cloud service.
2. Review routes, distance, duration, and previously visited roads.
3. Prepare for an unfamiliar drive using route and road information when providers support it.
4. Repeat deterministic GPS scenarios during development without a physical device.

## Goals

- Android-first mobile app from one React Native/TypeScript codebase.
- Local-first operation, user-controlled tracking, no mandatory account, backend, subscription, or AI.
- Deterministic, testable calculations and transparent road-familiarity rules.
- Replaceable external providers and simulation through the same tracking engine as production.
- Accessible, low-distraction UI with shared tokens and Thai/English readiness.
- Minimum necessary permissions and explicit tracking state.

## Non-goals and anti-goals

- No turn-by-turn navigation, lane-level claims, driver scoring, or unverified hazard/safety guidance.
- No temporary web application, microservices, mandatory cloud sync, analytics, or paid infrastructure in MVP.
- No claim that nearest-road matching is always correct or that familiarity means competence.
- No invented traffic, toll prices, road conditions, landmarks, imagery, or GPS values.
- No bypassing Android background, permission, or security restrictions.
- No broad implementation of every proposed screen before its roadmap phase.
- No tracking after force-stop guarantee and no production-ready claim without required physical-device tests.

## Functional requirements by release priority

### P0 — foundation and local trip value (MVP)

- **FR-01 Dashboard:** local daily/weekly/monthly/all-time trip, distance, duration, road, recent-trip, tracking, and familiarity summaries. Only metrics supported by implemented data may be shown.
- **FR-02 Foreground GPS tracking:** coordinates, map position, estimated speed, heading when supplied, accuracy, distance, elapsed time, live polyline, start/pause/resume/stop. Handle denied permission, unavailable/low-accuracy GPS, duplicate samples, jumps, stationary state, offline use, and interruption without fabricating data.
- **FR-04 Local trip management:** history, detail, route display, replay from recorded samples, date/search filtering, statistics, deletion confirmation, export/import, and interrupted-trip recovery. Preserve raw samples separately from processed data.
- **FR-08 Basic local profile:** units and tracking/simulation preferences needed by MVP; vehicle/fuel/voice options may be deferred until their consuming features exist.
- **Simulator:** development-only manual coordinates, configurable speed/heading/accuracy/interval, start/pause/resume/stop/reset, 1x/2x/5x/10x replay, deterministic fixtures, and GPX/GeoJSON/JSON import. It must call the production tracking pipeline.

### P1 — learning and route preparation

- **FR-05 Road intelligence:** conservative map matching, segment identity/name when known, visit counts/dates/distance, discovery, transparent configurable familiarity, uncertainty states, and handling for parallel/elevated/frontage roads and poor accuracy.
- **FR-06 Route planning:** origin/destination/current/saved locations, alternatives, distance/duration, deterministic difficulty and familiar-road percentage, estimates for fuel and available toll data, and ranking by fastest/shortest/easiest/familiar/cost.
- **FR-07 Route preview:** route overview, road sequence, supported intersections/transitions, verified landmarks/checkpoints, authorized imagery when available, and external navigation deep links.
During driving, use a low-distraction interface with speed, time, distance, pause, resume and stop. Show current road only when FR-05 supports a reliable match. After driving, derive frequent routes, familiarity, expenses and monthly reports from local records. Separate estimates from actual costs.

### P1 extension — driving preparation and learning

The [screen registry](design/screen-registry.md) defines the approved reference scope. After choosing a route in RM-17, open Driving Preparation directly or via RM-18 as the central pre-drive entry. Preserve the route selection across study steps. RM-11 also opens RM-35 after a trip. The extension is post-MVP.

- **FR-06 / RM-26** Explain route difficulty using versioned, deterministic factors such as supported junctions, U-turns and expressway segments. Show the basis and missing inputs. Withhold the score when evidence is insufficient. It is a route estimate, not a driver rating.
- **FR-07 / RM-27–29** Study authorized route imagery, signs and verified checkpoints in order. Link numbered points to the map and distance along the route. Preview complex junctions, expressway entrances and exits, U-turns and supported lane context only while parked. Never infer the correct lane, prescribe maneuvers or present generated imagery as evidence.
- **FR-07 / RM-30–32** Review verified destination entrances, parking entrance steps, pickup points and parking conditions. Show source and freshness for fees and availability. Rehearse the selected route with pause and review at checkpoints, separate from recorded-trip replay and developer simulation.
- **FR-06 / RM-33–34** Use a pre-drive checklist for fuel, vehicle condition, backup route, essentials and weather checks. Calculate departure time from target arrival, estimated duration and an explicit buffer. Itemize fuel from distance, consumption and price, plus known tolls. Distinguish partial totals and unknowns from zero. Do not infer traffic or parking availability.
- **FR-05 / RM-35** Summarize completed drives, changes in route familiarity and uncertain matches from local history. Keep familiarity distinct from competence.

All road facts require traceable sources. Label simulation, stale or unavailable data. The reference examples are visual fixtures only. No live guidance or provider integration is authorized by this extension.

### P1 — voice

- **FR-10 Voice basics:** configurable, non-distracting announcements for tracking state, new roads, and trip summaries after their data exists.

Optional live traffic, weather and external Street View require separate approved providers, coverage in Thailand, licensing and freshness checks. Keep these deferred. Without a source, show unavailable. Fuel estimates use distance ÷ km per litre × price per litre. Apply known tolls per leg and round only displayed amounts.

### P2 — Android automation and optional intelligence

- **FR-03 Background tracking:** foreground location service, persistent notification, background permission, process recovery, battery-optimization guidance, and honest force-stop limitations. Physical-device verification is mandatory.
- **FR-09 Automation:** Bluetooth/activity triggers with mocks first, deduplication, false-trigger prevention, manual fallback, and Android-compliant startup.
- **FR-11 Native features:** notifications, overlay, widget, quick-settings tile, and Android Auto feasibility only after OS/eligibility investigation.
- **FR-12 Optional AI coach:** provider interface, summaries/explanations/insights/questions with cost controls. No continuous driving calls and no precise-history transmission by default.

## MVP scope boundary

Included: Phase 1 foundation, Phase 2 core UI, Phase 3 simulation, Phase 4 foreground tracking, and Phase 5 persistence. The MVP may show only real locally derived values. Road intelligence and route planning are post-MVP; background tracking is not silently included merely because location APIs expose it.

Excluded from MVP: production background service, Bluetooth automation, AI coach, route provider integration, road map matching, street imagery, widgets/overlays, Android Auto, cloud accounts/sync, and paid services.

## Non-functional requirements

- **Privacy/security:** local database by default; export is user-initiated; minimum permissions; deletion and backup; no secret or precise coordinate logging.
- **Reliability:** active trip state persisted; transactional writes; versioned non-destructive migrations; recovery after ordinary process death; explicit interrupted state.
- **Performance:** adaptive sampling where useful, indexed local queries, batching, no remote request per GPS sample, no synchronous heavy SQLite work on the UI path.
- **Offline behavior:** tracking, local history, replay, and simulator must not depend on network availability.
- **Accessibility/localization:** large touch targets/readable type, dark/light themes, accessible colors/status, externalized strings with Thai/English readiness.
- **Cost:** 0 THB target recurring infrastructure cost; any necessary paid proposal requires prior approval.
- **Compatibility:** Android 7+ is the SDK 58 baseline; practical iOS source compatibility is retained but not a separate MVP acceptance target.
- **Testability:** deterministic business logic, injected clocks/providers where useful, synthetic labeled fixtures, no network dependency in unit tests.

## Acceptance criteria for Phase 0

- All 16 requested planning outputs are represented without duplicate source-of-truth documents.
- Actual environment findings and missing prerequisites are recorded.
- Proposed stack, compatibility, provider limits, architecture, simulator, database, roadmap, tests, deferred device checks, risks, and costs are documented.
- No installation, scaffolding, cloud provisioning, or fabricated verification occurred.
- Phase 1 has explicit entry criteria and remains blocked pending user approval.

## MVP acceptance criteria (for later phases, not yet passed)

1. A development build runs on an Android Emulator; simulator and production location providers feed the same tracking engine.
2. Deterministic fixtures cover normal, stationary, duplicate, jump, low-accuracy, signal-loss, offline, interrupted, and restart scenarios.
3. Trip state survives ordinary process recreation; force-stop behavior is documented, not guaranteed.
4. Raw samples and processed trip data persist locally with tested versioned migrations and transactional writes.
5. History, detail, replay, deletion, export/import, and dashboard totals agree with fixture-derived expected values.
6. No remote request is made per GPS sample; core flows pass in airplane mode.
7. Denied permissions and unavailable GPS produce honest states and recovery paths.
8. Relevant unit/integration/emulator tests pass and evidence is recorded at the correct verification level.
9. Development simulator access is disabled in production configuration.
10. Physical-device-only claims remain deferred and no production-readiness claim is made.

## Principal risks

| Risk | Impact | Mitigation / decision point |
|---|---|---|
| No JDK, Android SDK/Studio, ADB, emulator, or AVD currently available | Phase 1 cannot build or verify Android | User installs prerequisites; verify versions before scaffolding |
| Node toolchain is inconsistent (active 26.13.0, nvm entries 16.20.2 and 26.15.1) | Tooling incompatibility or irreproducible builds | Pin a supported Node LTS and package manager in Phase 1 |
| Newest Expo/RN/native-library combination may have integration defects | Build or map failures | Verify `expo-doctor`, lockfile, development build, and MapLibre smoke test before feature work |
| MapLibre maintenance/version evidence is incomplete | Map integration risk | Treat as proposed; verify package release and SDK 58 compatibility in Phase 1 |
| Public OSM tiles, Nominatim, and OSRM demo have strict limits/no SLA | Blocking or unreliable production service | Provider abstraction, compliant caching/attribution, no production dependence without approved provider |
| GPS noise, road ambiguity, and sparse OSM names | Incorrect road history | Accuracy/quality flags, uncertainty states, conservative matching, no fabricated certainty |
| Background execution and OEM policies | Missing/incomplete trips | Phase 9, foreground-service compliance, real-device matrix, manual fallback |
| Location history is sensitive | Privacy harm | Local-only default, redaction, user export/delete, no AI transmission |
| Scope spans 13 phases | Delayed usable product | Enforce MVP boundary and one approved phase at a time |
| Emulator cannot prove real GPS/background/Bluetooth behavior | False confidence | Explicit evidence levels and mandatory deferred physical-device checklist |
