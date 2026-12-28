# RoadMind

Personal, local-first driving companion for beginner drivers. Android is the production target; the Windows machine is only the development environment. RoadMind complements Google Maps and Waze rather than replacing turn-by-turn navigation in the MVP.

## Current state

- Phase: 0 — planning and feasibility.
- Repository was empty on 2026-12-28; no application code or Git repository exists yet.
- Phase 0 permits inspection and planning documents only. Do not scaffold, install dependencies, install SDKs, provision services, or begin Phase 1 without user approval.
- Physical Android verification is deferred. Never claim emulator results as physical-device verification.

## Context loading

1. Read this file and `docs/progress.md`.
2. Read only documents relevant to the task:
   - `docs/requirements.md`: scope, priorities, acceptance criteria, risks.
   - `docs/architecture.md`: stack, boundaries, providers, simulation, database.
   - `docs/roadmap.md`: phases, dependencies, emulator setup, gates.
   - `docs/decisions.md`: decision rationale and alternatives.
   - `docs/testing.md`: test strategy, evidence levels, deferred device tests.
3. Locate targeted source files and reuse existing decisions and components.
4. Do not scan generated output, `node_modules`, caches, build artifacts, or unrelated logs.

## Non-negotiable constraints

- One React Native + TypeScript mobile codebase; no temporary web app.
- Android first; preserve practical iOS compatibility without expanding MVP scope.
- Local first, privacy first, free first, simulation first; target recurring infrastructure cost is 0 THB.
- Deterministic logic before AI. AI is optional and never required for tracking, calculations, persistence, map matching, routing, or automation.
- Keep business logic independent of UI and use provider interfaces only at real external/native boundaries.
- Keep raw GPS samples separate from processed trips/road data. Precise location history stays local by default.
- Do not fabricate GPS, road, traffic, toll, hazard, imagery, test, or verification data.
- No analytics, hidden tracking, hardcoded secrets, sensitive location logs, or external AI transmission by default.
- No paid service, backend, cloud resource, broad refactor, destructive migration, phase change, commit, or push without the required approval.
- Development-only simulator and diagnostics must be excluded from production access.

## Proposed stack (Phase 0 decision pending)

Expo SDK 58 development build, Expo Router, TypeScript, React Native 0.88, Expo SQLite, Expo Location, MapLibre React Native, Jest 30 + `jest-expo` + React Native Testing Library. Select a supported Node LTS and JDK 17 during environment setup. Expo Go is not a verification method for native map/background behavior.

## Commands

Application commands do not exist yet. Define and verify them in Phase 1 after scaffolding. Until then, use only targeted read-only inspection commands. Future commands must use package-manager scripts and must not require a physical device for unit or simulation tests.

## Implementation workflow

Load → scope → inspect → implement the smallest maintainable change → run relevant tests → update affected docs → report evidence and limitations. Test changed behavior first and broader regressions at phase boundaries. Use one primary agent by default; subagents require a specific isolated benefit.

## Verification levels

`NOT_TESTED`, `MOCK_VERIFIED`, `UNIT_TEST_VERIFIED`, `INTEGRATION_VERIFIED`, `EMULATOR_VERIFIED`, `PHYSICAL_DEVICE_VERIFIED`. Record only levels actually achieved. Force-stop recovery, screen-off/background tracking, Bluetooth, OEM battery behavior, and real-world GPS/map matching require physical-device verification before production readiness.