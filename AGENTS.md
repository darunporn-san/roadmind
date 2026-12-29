# RoadMind

Use one primary agent. Read [progress](docs/progress.md) and [handoff](docs/handoff.md) first. Check the current approval gate and use the [documentation index](docs/README.md) for task-specific references only.

## Permanent Visual Design Lock

For every phase, use the relevant approved [design images](docs/design/) as the visual source of truth. Follow the [design system](docs/design-system.md) and [screen registry](docs/design/screen-registry.md). Reuse approved tokens and shared components. Preserve layouts and navigation. Any redesign, including shared elements, requires explicit user approval.

## Scope and approvals

Stop at each phase boundary. Record explicit visual approval for the relevant screens and verify completion criteria before closing a UI phase. Obtain separate authorization to start the next phase. Broad refactors, destructive migrations, external services, commits and pushes require approval.

## Local-first architecture

- Continue the existing Expo Router, React Native and TypeScript app with shared dependencies. Thai by default, one personal user in Thailand, Android first on Windows.
- Keep data private, local and deterministic. Target zero recurring cost. No authentication, backend, paid APIs, mandatory AI, analytics or hidden tracking.
- Separate raw location samples from processed records. Label simulations. Never fabricate real GPS, road, traffic, toll, hazard, imagery, routing or verification evidence.
- Keep business logic outside UI. Use provider interfaces at external boundaries. Restrict simulator and diagnostics to development.

## Verification

For implementation work run `npm.cmd run typecheck` and `npm.cmd test -- --runInBand`. Follow the [test plan](docs/testing.md) and [Windows preview guide](README.md). For UI changes verify navigation, interactions and Light, Dark and System modes on Android. Save screenshots and reference comparisons. Document actual results, deviations and limitations in progress and handoff.

Distinguish unit, integration, emulator and physical-device evidence. Expo Go cannot verify native maps or background behavior. Physical GPS, Bluetooth, OEM battery behavior and force-stop recovery require device tests.
