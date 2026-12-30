# RoadMind handoff

Phase 4 · IN_PROGRESS. [Phase 2 closed](phase-2-closure.md), [Design Freeze active](design-freeze.md), Phase 3 closed. [User approval](phase-2-final-resolution.md) covers 2E, 2F, 2G, lesson detail and synthetic-first Phase 4.

P4-02 PASS. The [tracking engine](../src/core/tracking/engine.ts) processes mock and replay via shared intake. P4-03 partial, in-memory checkpoint and interrupted recovery verified. TypeScript and [77 Jest tests](../tests/unit/tracking.test.ts) in 9 suites passed. [Production export](overnight-audit/export-p4.log) passed with simulator and fixtures excluded.

Next confirm retention, deletion and recovery policy before durable checkpoints. Obtain separate native dependency and Android configuration approval before P4-04. See the [checkpoint](overnight-audit/progress.md).

## Historical handoff

- Implementation — H05–H07 resolved. All 35 primary mock screens and four subviews implemented. Phase 2 remains open for [user review](phase-2-final-resolution.md). Freeze inactive. Phase 3 gated.
- Functional — Native debug APK reused. TypeScript and 30 Jest tests passed. [Targeted checks](testing.md)
- Visual — [Evidence index](screenshots/phase-2h-3/index.md) covers all views. Lesson detail needs a dedicated reference.
- Approval — Review the consolidated evidence and decide on the provisional lesson viewer. Closure and freeze require separate approval.

## Historical Phase 2H-2 · READY_FOR_FINAL_REGRESSION

- Implementation — Both stop paths open mall trip 2. Progress uses the toll-free alternative. Trip visits match direction. Preview names fuel and tolls. [Backlog](phase-2h-audit.md)
- Functional — TypeScript and 16 targeted tests passed. Android confirmed both stop paths, scoped progress and edited rates. [Results](testing.md)
- Visual — [Six comparisons](screenshots/phase-2h-2/comparison/) inspected. Scroll for the summary detail action and preview cost. No new asset blocker.
- Approval — Awaiting user review and separate 2H-3 authorization. H05–H07 deferred. Earlier approvals and 2F deferral stand. Phase 2 remains open.

## Phase 2G-3 · AWAITING_VISUAL_APPROVAL

- Implementation — RM-33–35 use session-only plans, vehicle rates, route alternatives and separate preparation and driving history. The user authorized 2G-3 on 2026-12-29 with 2G-2 review pending.
- Functional — TypeScript passed. Jest passed 28 tests in 7 suites, then 11 targeted tests in 2 suites after route scoping. Android verified the hub, preview links, history, road knowledge and themes. [Results](testing.md)
- Visual — Reviewed each reference against Light and inspected Dark and System. [Captures](screenshots/phase-2g-3/) · [Comparisons](screenshots/phase-2g-3/comparison/)
- Approval — Pending for RM-33–35. Phase 2E, 2G-1 and 2G-2 still await review. Phase 2F remains DEFERRED_BY_USER with its audit intact. Phase 2 remains open.

Open the last two hub tiles or the progress card. Route Preview has direct links. Tap the date or time to adjust day, hour and minute. Save per route. In cost, choose a total or use the selector below it. Edit fixed costs below the totals. Road Knowledge uses the selected plan. Trip Summary uses its own linked route and preserves the active selection. Reload clears session state.

## Phase 2G-2 · AWAITING_VISUAL_APPROVAL

The user authorized 2G-2 on 2026-12-29 with 2G-1 review pending. The 2E and 2F records below still apply.

- Implementation — From the hub, open เตรียมตัวก่อนถึง, ที่จอดรถ or ซ้อมเส้นทาง. Tap the destination image for the arrival map, a parking zone for its entrance, or a step for notes. All parking information and illustrations are simulated.
- Functional — Android navigation and playback checked. Tap the speed to cycle 1×, 2×, 4× and 0.5×. Each planned minute takes six rehearsal seconds at 1×. Playback pauses at checkpoints. Reaching the end during playback adds one review per ordered pair and alternative. Seeking alone gives no credit. Reload clears session progress.
- Visual — Reviewed the four individual panels and theme captures. [Testing](testing.md) · [Android](screenshots/phase-2g-2/) · [Comparisons](screenshots/phase-2g-2/comparison/)
- Approval — Pending. The user separately authorized 2G-3.

## Phase 2G-1 · AWAITING_VISUAL_APPROVAL

On 2026-12-29 the user authorized Phase 2G-1 despite pending Phase 2E visual review and deferred Phase 2F (DEFERRED_BY_USER). This overrides earlier gate records. Existing settings and planning remain available.

Routes → comparison → preview → scroll to เตรียมตัวก่อนออกเดินทาง. Tap the route overview for RM-26, the image for the lesson viewer, or the first three tiles for RM-27, RM-29 and RM-28. The last two tiles open future-phase notices. Review a lesson or a junction to update the hub. Reload clears reviews. The 2E score remains on its original 100-point scale. The preparation exercise uses a separate 10-point fixture.

[Testing](testing.md) · [Android](screenshots/phase-2g-1/) · [Comparisons](screenshots/phase-2g-1/comparison/). Visual Learning Detail needs a dedicated reference. Visual approval remains pending.

## Existing settings and planning

Profile opens all five settings screens. Both privacy and backup rows open RM-25. The vehicle pencil and first two rows open the six-field editor. Preferences reset on reload. ThemeProvider applies changes immediately. Automation, voice preview and backup actions are simulated. Destructive confirmations leave the sample intact.

The core ฿1,840 sample adjusts by the fuel-cost difference. Expenses, trip detail, summary, reports and route estimates use distance ÷ km/L × THB/L plus known tolls. [Testing](testing.md) · [Android captures](screenshots/phase-2f/) · [Comparisons](screenshots/phase-2f/comparison/)

Routes opens search from the endpoints and comparison from the cards. Scroll below the cards for search and saved routes. Profile opens driving preferences. Saved routes and preferences reset on reload. Plans stay separate from trips. The profile controls the recommendation through driving style and toll avoidance. U-turn and narrow-road switches store preferences only. The header plus opens search from Saved Routes. Preview scrolls to cost and save. The new planning maps and car are illustrative. See [verification](testing.md) for visual differences.

- History opens detail and monthly report. Detail opens replay and summary. Stopping Drive or Active Trip opens the completed sample. The development simulator is below the History list.
- Keep raw samples separate from projected segments. The active preview shows 12.4 km and the completed fixture shows 34 km.
- Maps are schematic. GPS, persistence, background tracking and the simulation engine remain future work. Physical-device behavior is unverified.
- For the next authorized task, consult the [roadmap](roadmap.md), [requirements](requirements.md) and relevant [screen references](design/screen-registry.md). Follow the [shared rules](../AGENTS.md) and use [testing](testing.md) for prior evidence.

## Android E2E · 2026-12-30
[Report](../e2e/report.md) · [Commands](../e2e/README.md) · [Coverage](../e2e/coverage.md). Debug build and install succeeded. Three smoke runs blocked. Final regression 25 blocked, 0 passed, 0 failed, 0 skipped, 0 verified screens in 15.395 s. Android window service returned DEAD_OBJECT and null focus. TypeScript passed. Jest navigation timed out, then 58/58 passed on retry. Production export and static RM-15 redirect and exclusion checks passed. Release runtime and visual checks pending. Phase 2 open, freeze inactive, Phase 4 gated. Restore a responsive test AVD before rerunning.
