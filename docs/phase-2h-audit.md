# RoadMind Phase 2H-1 delta audit

H05–H07 resolved. All 35 primary mock screens and four subviews implemented. Phase 2 remains open for [user review](phase-2-final-resolution.md). Freeze inactive. Phase 3 gated.


29 December 2026 · Audit complete · Phase 2H-2 corrections recorded below

The [preliminary report](phase-2h-preliminary-audit.md) supplies the 35 earlier comparisons. This delta closes the three screen exclusions and reviews the withheld source and affected contracts. The [progress](progress.md), [handoff](handoff.md) and [registry](design/screen-registry.md) still record 2G-3 visual approval as pending.

**Snapshot** — main at 66a151e1a08119b77a7b0ec992f94211d670edc1. Git status matched the preliminary inventory plus the preliminary report. No staged changes. The same 12 tracked application files and one test were modified. The planning, preparation and settings trees, route entries and two test files remain untracked. Git cannot establish byte identity for the earlier dirty files. The review used current source for those paths.

## Final screen coverage

P carries forward archived visual observations. D adds source review of affected behavior. V adds a direct review of the new reference and Android comparison. Approval applies to the recorded screens and captures.

| Screens | Coverage | Findings and gate |
|---|---|---|
| RM-01–05 | P + D | Approved. Core tabs retain the five-tab structure. Routes uses shared planning. Home and History use an illustrative expense baseline with the vehicle fuel delta. Profile now uses shared settings. |
| RM-06–10 | P + D | Approved. Road Knowledge opens active progress. Frequent Routes and Expenses use current vehicle rates. Active Trip shares the stop path with Drive. See backlog. |
| RM-11–15 | P + D | Approved. Summary passes linked route identity. Detail and Monthly Report use shared rates. Replay retains bounded seek and timer cleanup. Simulator remains development-only. |
| RM-16–20 | P + D | Pending. Search, comparison, preview, saved routes and profile share planning state. The earlier RM-18 capture predates the three new links. Lower actions require scrolling. |
| RM-21–25 | P + D | Pending visual review. Existing [2F evidence](testing.md#phase-2f--visual-review-pending--rm-2125) retained. Vehicle settings supply rates. The archived 2B appearance dialog predates RM-24. |
| Hub, RM-26–29, point and lesson details | P + D | Pending. Hub now opens all three new screens. Lessons and checkpoints share per-route reviews. Lesson detail has only a reference row and awaits a dedicated design. |
| RM-30–32 and parking entrance | P + D | Pending. Destination and parking use the selected destination. Rehearsal tracks played checkpoints separately from driving history. Simulated illustrations and schematic maps remain as documented. |
| [RM-33 Departure Planner](screenshots/phase-2g-3/comparison/RM-33.png) | V + D | Pending. Reference 12. Arrival and departure modes, result and checklist visible. Preparation and parking buffers occupy the weather and traffic positions. Save is below the fold. |
| [RM-34 Trip Cost Calculator](screenshots/phase-2g-3/comparison/RM-34.png) | V + D | Pending. Reference 13. Vehicle, toll and both totals visible. Fixed charges and comparisons follow below. The captured ฿138.11 one-way and ฿276.23 return totals agree with full-precision fuel arithmetic. |
| [RM-35 Route Learning Progress](screenshots/phase-2g-3/comparison/RM-35.png) | V + D | Pending. Reference 14 bottom panel 4. The 92% history ring and distance are visible. Weekly trip counts replace score history. Preparation has its own ring and tasks. |

**Coverage** — 35 numbered screens plus the hub and three auxiliary views. The earlier finding of no confirmed visual defect applies to the archived states. Current navigation and data findings below supersede the preliminary functional uncertainty.

## Functional evidence

- Settings wraps planning in the root layout. Ordered endpoints and alternative index key saved departures, reviews and rehearsal. Changing vehicle data remounts the calculator. Reload clears session state.
- RM-18 and Hub open RM-33–35. RM-06 uses active selection. RM-11 passes a route ID into a scoped plan, preserved through nested study links. Unlinked alternatives show unknown history. The reported return-trip check retained the outbound selection.
- [Recorded 2G-3 checks](testing.md#phase-2g-3--2026-12-29) report TypeScript, 28 Jest tests across seven suites and 11 targeted tests after scoping. Android Expo Go covered Light, Dark and System. Examples include 07:53 departure for 09:01 arrival, ฿296.23 return with parking, and one lesson moving preparation to 8% while visits stayed at 15.
- Evidence reused from existing captures and tests. No fresh runtime or physical-device verification. Source findings below identify reproducible paths for later confirmation.

## Prioritized correction backlog

| Priority | Finding | Acceptance check |
|---|---|---|
| P1 | **RM-11 → RM-35 identity.** Drive and Active Trip stop without passing an ID. [recordFor](../src/shared/history/records.ts) falls back to trip 0. The 12.4 km active sample therefore opens the 34 km work trip and its progress. | Pass the matching simulated trip identity or show unavailable history. Verify both stop paths and preserve the selected plan. |
| P1 | **RM-35 mall link.** [learning.ts](../src/shared/preparation/learning.ts) maps the toll-free mall history to 0-2-1. [Planning](../src/shared/planning/state.tsx) assigns that option ฿40 toll. | Match the actual variant or leave it unknown. Check all four links in both directions and verify the mall route through Summary. |
| P1 | **RM-18 cost label.** [Preview](../src/shared/planning/Screens.tsx) labels the rounded fuel-plus-toll total as fuel. The default ฿138 includes ฿40 toll. | Label the combined estimate or display fuel separately. Compare with RM-34 for toll and toll-free routes after changing vehicle rates. |
| P2 | **RM-12/11 versus RM-35 segments.** [Trip records](../src/shared/history/records.ts) attach visits without filtering direction. RM-35 filters by direction. Trip 0 can therefore include return segments in its outbound summary. | Apply consistent direction rules to segment links and counts. Check outbound and return samples independently. |
| P2 | **Navigation gaps.** RM-17 cards open RM-18 only, despite the registry requiring direct hub access. [RM-08](../src/shared/intelligence/FrequentRoutes.tsx) preview opens a pending alert. | Verify direct hub entry and preview with the selected pair and variant. Preserve existing RM-18 access and back behavior. |
| P2 | **Scoped route editing.** [RouteStrip](../src/shared/preparation/Parts.tsx) opens global comparison from a history-scoped route. A return trip can show outbound endpoints on edit. | Verify the edit target matches the displayed route and back restores the original active selection. |
| P3 | **Evidence and registry.** The registry introduction lags the detailed rows. The updated hub and preview need current visual evidence for approval. | Reconcile phase text and compare affected screens individually. Keep lesson detail provisional until its design is approved. |

## Phase 2H-2 correction record

READY_FOR_FINAL_REGRESSION · P0 0/0 · P1 3/3 resolved. IDs follow the original backlog order. Source paths below are relative to src/shared. [Checks](testing.md) · [Captures](screenshots/phase-2h-2/) · [Comparisons](screenshots/phase-2h-2/comparison/)

| ID | Priority | Status | Root cause, correction and evidence |
|---|---|---|---|
| H01 | P1 | RESOLVED | Both callers omitted the trip ID. intelligence/TripState.tsx returns the mall sample target from stop. components/DesignPreview.tsx and intelligence/ActiveTrip.tsx use it. Both Android paths showed trip 2 and 72% familiarity. The active preview shows 12.4 km and the linked record stores 12 km. |
| H02 | P1 | RESOLVED | preparation/learning.ts linked the mall to the toll option. Changed to 0-2-2. Android showed economy and ฿0 toll. tests/unit/history.test.ts checks all four links in both directions and unknown history for 0-2-1. |
| H03 | P1 | RESOLVED | planning/Screens.tsx described the combined total as fuel. The Thai label now names fuel and tolls. Android confirmed ฿177 and ฿128 at edited rates. RM-34 retains decimal precision. |
| H04 | P2 | RESOLVED | history/records.ts matched visits by trip alone. Added direction matching for summary, detail and replay to preserve H01 identity. tests/unit/history.test.ts checks all 24 samples. Android showed six mall segments and six visits. |
| H05 | P2 | RESOLVED | Native direct Hub and scoped route preview verified. [Checks](testing.md) |
| H06 | P2 | RESOLVED | Scoped route edits retain the displayed endpoints and variant. Back preserves the active plan. [Evidence](phase-2-final-resolution.md) |
| H07 | P3 | RESOLVED | Registry reconciled and Hub and preview comparisons reviewed. Lesson design remains provisional. [Evidence](phase-2-final-resolution.md) |

No new asset blocker. Earlier visual approvals remain recorded. Updated comparisons await review. Phase 2H-3 requires separate authorization.

### Targeted review · 29 December 2026

Checked the six changed application files and history test against the recorded Android results, comparisons and 16 passing tests. Both stop handlers pass trip 2, scoped progress preserves the active plan, and trip records use the same direction filter as learning history. The preview rounds fuel before adding whole-baht tolls. The edited rates yield ฿177 and ฿128 as captured. No theme or shared layout changes. The corrected label fits in the Light and Dark captures.

The active preview and history use separate fixed values (12.4 km and 24:16 versus 12 km and 24:00). This existing sample difference is independent of the corrected route identity. No unresolved P0/P1 or confirmed regression. No application edits or repeat test runs. H05–H07 remained deferred at the 2H-2 gate.

### Phase 2H-3 disposition

Historical 2H-3 findings superseded by the [final resolution](phase-2-final-resolution.md).
