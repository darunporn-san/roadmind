# RoadMind Decisions

Status meanings: **Accepted for planning** means the Phase 0 recommendation is coherent but still requires user approval before implementation. **Proposed** means a later compatibility/provider decision remains.

## ADR-001 — Android-first, single React Native codebase

- Status: Accepted for planning.
- Decision: Build Android first in React Native/TypeScript; preserve practical iOS compatibility without adding iOS-only MVP work.
- Reason: Matches the target, available emulator workflow, and requirement not to rewrite when a device arrives.
- Alternatives: Native Kotlin only (better direct Android control, no shared iOS path); separate web prototype (rejected because it duplicates logic and is not the target).
- Constraint: Windows is the development host, not an application layout target.

## ADR-002 — Expo development build rather than Expo Go or bare RN

- Status: Accepted for planning; package compatibility Proposed.
- Decision: Use Expo SDK 58 development builds with project-specific native code.
- Reason: Supports Expo Router/SQLite/Location and native MapLibre while reducing native maintenance versus bare RN.
- Alternatives: Bare RN offers control at higher setup cost; Expo Go is fastest but cannot support MapLibre and all required background-location behavior.
- Consequence: Native dependency/config changes require rebuilding. Jest/Expo Go success never counts as native verification.

## ADR-003 — Local-first modular monolith

- Status: Accepted for planning.
- Decision: Feature modules with domain logic independent of UI; local SQLite; no backend for MVP.
- Reason: Lowest recurring cost, offline value, privacy, and testability.
- Alternatives: Cloud backend/sync adds cost, accounts, security and operations without current need; microservices are unjustified.
- Consequence: Backup/export and migrations are product responsibilities and must be tested.

## ADR-004 — One tracking pipeline for native and simulated GPS

- Status: Accepted for planning.
- Decision: Mock, replay, and native providers emit the same normalized samples into the same state machine and calculations.
- Reason: Prevents simulation-only behavior and makes deterministic tests meaningful.
- Alternatives: Separate demo tracker (rejected: duplicate logic/false confidence); direct UI calls to Expo Location (rejected: untestable and coupled).
- Consequence: Raw samples and derived data remain separate; provider source is explicit.

## ADR-005 — Provider abstraction at external boundaries only

- Status: Accepted for planning.
- Decision: Introduce `LocationProvider` in Phase 3 and other provider contracts only when their features begin.
- Reason: External/native systems are replaceable; premature generic abstractions add complexity.
- Alternatives: Abstract every possible service now (rejected) or call vendors directly throughout features (rejected).
- Consequence: Public OSM/OSRM/Nominatim endpoints are not permanent production commitments.

## ADR-006 — Deterministic, transparent road familiarity

- Status: Accepted for planning; formula deferred to Phase 6.
- Decision: Versioned rules based on observable visits/recency/distance or similar documented inputs, with uncertainty represented.
- Reason: Users and tests need explainable results; AI cannot supply core counts or scores.
- Alternatives: AI-generated familiarity (rejected as non-deterministic/costly) and binary visited/not-visited only (insufficient but may be an initial display).
- Constraint: Familiarity is not driving competence; ambiguous matches remain unknown.

## ADR-007 — SQLite with explicit versioned migrations

- Status: Accepted for planning.
- Decision: Use Expo SQLite async APIs and RoadMind-owned forward migrations, repositories, transactions, and indexes.
- Reason: Relational trip/sample/road data, local queries, and crash-safe writes fit SQLite.
- Alternatives: AsyncStorage/JSON files are unsuitable for query-heavy raw samples; an ORM is deferred until query complexity justifies it.
- Consequence: Migration/upgrade/export/import tests are mandatory; destructive changes need approval.

## ADR-008 — Conservative public-service use; production providers undecided

- Status: Proposed.
- Decision: Treat MapLibre as renderer and evaluate OSM-compatible tiles, OSRM/Valhalla, and Nominatim behind providers.
- Reason: MapLibre does not supply data; public OSM tiles forbid bulk/offline prefetch and have no SLA; OSRM demo is max 1 request/s/no guarantees; Nominatim is max 1 request/s aggregate/no autocomplete and requires caching.
- Alternatives: Immediate paid provider (rejected without demonstrated need/approval); self-hosting (deferred due operational cost); unrestricted public endpoint dependence (rejected).
- Consequence: Production map/routing/geocoding provider and offline strategy need a separate decision before relevant release.

## ADR-009 — Zustand only on demonstrated shared-state need

- Status: Accepted for planning.
- Decision: Start with React state and feature services; add Zustand when cross-screen client state cannot be kept simple locally.
- Reason: Tracking state belongs in a well-defined engine/store and persistence, not scattered global state.
- Alternatives: Global store from day one (unnecessary) or context for every high-frequency GPS update (potential render churn).
- Consequence: Revisit with measured Phase 4 state-flow needs.

## ADR-010 — No AI dependency for core functionality

- Status: Accepted for planning.
- Decision: AI coach remains optional Phase 11 functionality, disabled by default and outside core calculations.
- Reason: Cost, privacy, determinism, offline behavior, and driving safety.
- Alternatives: Continuous cloud analysis (rejected); on-device AI (not evaluated for MVP).
- Consequence: Precise location history is not transmitted by default; summaries can be deterministic first.

## Open decisions

| Decision | Needed by | Evidence required |
|---|---|---|
| Exact Node LTS/package-manager pin | Phase 1 | Expo SDK 58 and dependency compatibility on Windows |
| MapLibre package version and tile provider | Phase 1 map smoke test / Phase 4 live map | Development-build compatibility, terms, attribution, cost, Thailand coverage |
| Styling approach | Phase 2 | Minimal dependency comparison against tokens/accessibility needs |
| Background implementation details | Phase 9 | Android version/OEM behavior and physical-device tests |
| Production routing/geocoding/offline maps | Phase 7 or production planning | Coverage, quotas, caching, SLA, privacy, cost and approval |
| Encryption-at-rest approach | Before sensitive production release | Threat model, SQLCipher/key-management verification, backup implications |
| Physical test device/OEM matrix | Phase 12 planning | Representative Android versions, GPS quality, OEM battery policies |