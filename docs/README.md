# RoadMind Documentation

## Canonical project records

- [Requirements](requirements.md) — product scope, priorities, MVP, risks, acceptance criteria.
- [Architecture](architecture.md) — approved/proposed stack, module boundaries, providers, simulation, database.
- [Roadmap](roadmap.md) — phase order, dependencies, environment setup, acceptance gates.
- [Decisions](decisions.md) — architecture decisions, alternatives, open choices.
- [Testing](testing.md) — test strategy, evidence levels, deferred physical-device checks.
- [Progress](progress.md) — compact current state and next action.

- [Design system](design-system.md) — shared UI and emulator evidence.
- [Handoff](handoff.md) — current changes, verification and approval gate.

## Setup and handoff

- [Windows setup and preview](setup-windows.md) — prerequisites, commands, known build issues, next steps for another machine.

## Phase artifacts

- [Phase 1 implementation plan](superpowers/plans/2026-12-28-phase-1-foundation.md)
- [Phase 1 emulator verification](verification/phase-1/) — actual build/test evidence after execution.

## Organization rules

Root-level `docs/*.md` files remain the canonical records to avoid duplicate sources of truth. Phase plans and raw verification artifacts live in their phase folders. Application code lives under `src/`; automated tests live under `tests/`; Expo-required configuration remains at the repository root.