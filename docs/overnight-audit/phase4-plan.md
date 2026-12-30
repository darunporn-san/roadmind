# Phase 4 foreground GPS plan · Authorized for simulated tracking first

Scope follows the [roadmap](../roadmap.md), [sample contract](../gps-contract.md) and [scenario matrix](../gps-test-scenarios.md). This is a proposed sequence. Verify the selected provider's current Expo SDK 58 compatibility, Android target SDK and official permission guidance at implementation approval. No native dependency selected or installed.

1. Close the review gates and obtain separate Phase 4 authorization. Agree on numerical tolerances for distance, stationary drift, horizontal uncertainty, gaps, jumps and maximum plausible speed. Specify exact boundary cases and expected outcomes for each simulated trace. Keep replay and mock isolated from live records.
2. Build the pure tracking engine against the existing TrackingInput interface first. Preserve raw samples separately from derived segments, quality flags and totals. Use capture time, guard duplicate and reversed timestamps, and segment gaps. Require deterministic replays, no distance or visits across gaps, no stationary drift accumulation, separate U-turn directions and no road attribution without evidence.
3. Decide local recovery and privacy policy before collecting real data. Review backup exclusions, retention, deletion, redacted logging and signing. Define an atomic active-state checkpoint with session ID, last accepted sample and sequence. Test interrupted writes, recovery once, duplicate callbacks and explicit stop. Keep full history and migrations in Phase 5.
4. Obtain dependency and native configuration approval. Implement a foreground-only provider behind LocationProvider<'gps'>. Request foreground location on explicit start, explain precision in Thai and support denied, approximate, revoked, disabled services and settings return. Require valid WGS84 coordinates and UTC milliseconds. Convert speed to m/s and use null for unavailable heading, accuracy or ellipsoid altitude. Keep raw callback data separate. Reject stale callbacks after stop or session change.
5. Bind lifecycle and UI after engine tests. Keep one subscription, handle rapid start/stop, background transition, screen lock, process death and resume. Cancel pending subscriptions and ignore late events. Mark interruption explicitly. Reuse existing permission, unavailable and offline states. Show only confirmed position and age. Obtain separate approval for live map provider or design changes. No background permissions, automation or service in this phase.
6. Verify on a native development build with injected emulator coordinates and a separately approved physical-device test. Cover permission changes, provider loss, gaps, screen rotation, lock, process termination and restart. Compare raw samples and derived metrics against known inputs. Verify release isolation and all affected screens in Light, Dark and System against individual references. Record separate functional, visual and physical evidence.

Acceptance requires approved thresholds, deterministic engine tests, a single active listener, no post-stop events, no inferred movement during loss, idempotent recovery, no sensitive logs or unintended backups, successful native emulator checks and explicit visual review. Physical GPS accuracy and OEM recovery require device evidence. Background tracking remains a later phase.

## Task dependencies and proposed acceptance

These are review proposals. The roadmap retains the foreground engine, active recovery, native adapter and live map. No production identity, real samples or native module are needed to review the plan.

| ID | Depends on | Scope and acceptance | Test and privacy boundary | Approval |
|---|---|---|---|---|
| P4-01 | Phase 2 closure, freeze, Phase 3 closure | Agree on thresholds and fixture expectations | Exact boundaries in synthetic traces | Thresholds and Phase 4 start |
| P4-02 | 01 | Pure engine on TrackingInput. Separate raw and derived. Reject stale, reversed and duplicate contributions. Segment gaps, preserve directional legs and flag outliers | Replay all scenarios twice, compare totals and flags. No inferred road matches or raw logs | 01 |
| P4-03 | 02 | Atomic active checkpoint for session, sequence and last accepted sample. Restore interrupted once, stop idempotently and delete active state on discard | Inject write failures and process recreation. Local minimum data, no full history | Retention, deletion and recovery policy |
| P4-04 | 02–03 | Foreground provider behind LocationProvider<'gps'>. Normalize UTC, WGS84, accuracy, speed and nullable measurements. Handle disabled services, denied, permanent denial, approximate, revoked and settings return | Mock callbacks and injected coordinates. Ask only after Thai explanation and explicit start | Compatible dependency and Android permissions |
| P4-05 | 04 | Single subscription with cancellation on pause, stop, lock and background. Reject late callbacks. Resume by user action after interruption | Rapid repeated starts, pending cancellation, lifecycle, stale samples and loss. Verify zero callbacks after cleanup | Foreground scope |
| P4-06 | 05 | Live map and visible tracking state with confirmed position age, permission and offline feedback | Compare each affected view in all themes. No coordinate transmission without separate consent | Map source, provider, UI integration and visual review |
| P4-07 | 06 | Verify sustained sampling, cleanup, release boundary and recovery | Emulator fixtures, battery and memory profiling, physical GPS and OEM behavior separately | Physical device and real collection consent |

Approved fixture thresholds, subject to calibration before live use. Use 1 s requested cadence, a 10 s gap boundary with a new segment for gaps greater than 10 s, horizontal uncertainty above 50 m flagged, and implied speeds over 55 m/s flagged. Treat repeated timestamps as zero contribution. For stationary traces with zero reported speed and jitter within 5 m, require zero added distance. For accurate constant-speed traces require distance error within the larger of 5 m and 2%. Test exact limits and adjacent values, missing measurements and a single spike followed by a return. Raw evidence survives filtering. Sampling and stale-age limits require separate confirmation before live use.

## Readiness matrix · 30 December 2026

| Gate | Evidence | Result |
|---|---|---|
| Phase 2 and freeze | [Reconciliation](../phase-2-final-resolution.md) | PASS · 2E, 2F, 2G and lesson approved. Phase 2 closed and freeze active |
| Phase 3 | [Tests](jest-final.log), [export](export-final.log), [release](../../e2e/results/1798582130273-release.json) | PASS · closed after Phase 2. Thresholds approved |
| Privacy and production boundary | [Release](release-current.log) and scripts/verify-android-release.ps1 | Static PASS. No location access. Device backup transport NOT_RUN. Real data policy pending |
| Android | [Debug](debug-overlay.log), [isolated release](release-isolated.log), [E2E](../../e2e/report.md) | Builds PASS. 28 debug and two isolated release flows PASS across runs. |
| Skills | [Registry](../../.agents/skills/lookup.md) | Named review PASS, original numbering BLOCKED. No numeric prerequisite in roadmap |
| Dependencies | [Full](advisories-host.json), [production](advisories-prod.json) | FAIL · unresolved advisories. Review before distribution. No confirmed native runtime exploit |
| Distribution | [Signing instructions](../../README.md) | BLOCKED · external production key and certificate verification required. Test signature only |
| Authorization | [Roadmap](../roadmap.md) | PASS · Phase 4 authorized for simulated work first. Native configuration requires a separate decision |

The roadmap requires sequential closure and passing relevant tests. Distribution signing belongs to release readiness. Physical GPS and OEM checks require separate permission and device access. Nothing here authorizes background tracking or Phase 5.

### Decision sequence

- Close Phase 2 and activate the freeze only after the outstanding [visual decisions](../phase-2-final-resolution.md). Confirm formal Phase 3 closure against the core evidence.
- Approved fixture thresholds recorded before P4-02. Use synthetic samples for this work. Record the decision in the scenario matrix.
- Separately authorize Phase 4. Start with the pure engine. Obtain the active checkpoint policy, native package choice, permission scope and map decisions before the respective tasks. Physical collection requires explicit consent.
- The [skill proposal](../../.agents/skills/lookup.md) remains independent of the phase gates. The release key and advisory remediation belong to distribution. No approvals inferred from test results.
