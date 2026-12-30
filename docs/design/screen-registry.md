# RoadMind · 35 primary screens and four children

Positions in references 01–05 run left to right. Files 02 and 05 contain road intelligence and settings respectively. File 03 covers RM-11–15 and file 04 covers RM-16–20. Navigation and dependencies describe future scope. RM-01–05 are implemented with simulated data. Phase 2B is APPROVED. User approved RM-01 through RM-05. RM-06–10 are implemented with simulated data and received explicit Phase 2C visual approval on 2026-12-29. Phase 2C is complete. RM-11–15 received explicit Phase 2D visual approval on 2026-12-29. RM-16–35 and all four subviews are implemented. [Current review](../phase-2-final-resolution.md) records the approvals.

| ID | Screen | Reference · position | Layout | Components | Navigation | Dependency |
|---|---|---|---|---|---|---|
| RM-01 | Home Dashboard | [01-core-screens](01-core-screens.png) · 1 | Map, monthly grid, drive button, frequent routes | SimulatedMap, MetricGroup, RouteCard | Home → Drive | trips, costs |
| RM-02 | Drive | [01-core-screens](01-core-screens.png) · 2 | Map, guidance, speed, trip controls | SpeedIndicator, GlassBottomSheet | Drive → active trip | GPS, tracking |
| RM-03 | Routes | [01-core-screens](01-core-screens.png) · 3 | Endpoints, filters, map, options | Filters, RouteCard | Routes → comparison | routing |
| RM-04 | History | [01-core-screens](01-core-screens.png) · 4 | Date filters, monthly chart, trips | MetricGroup, SurfaceCard | History → detail | trip storage |
| RM-05 | Profile | [01-core-screens](01-core-screens.png) · 5 | Vehicle, metrics, settings | MetricGroup, ListItem | Profile → settings | vehicle preferences |
| RM-06 | Road Knowledge | [02-road-intelligence](02-road-intelligence.png) · 1 | Familiarity map, totals, roads | SimulatedMap, MetricGroup | Home → road detail | road history |
| RM-07 | Road Detail | [02-road-intelligence](02-road-intelligence.png) · 2 | Map, familiarity, characteristics | SurfaceCard, progress | Back to knowledge | road metadata |
| RM-08 | Frequent Routes | [02-road-intelligence](02-road-intelligence.png) · 3 | Filters, route list, thumbnails | Filters, RouteCard | Home → planned preview | trip aggregation |
| RM-09 | Driving Expenses | [02-road-intelligence](02-road-intelligence.png) · 4 | Monthly costs, donut, bars | SurfaceCard, chart | Home → expenses | cost calculation |
| RM-10 | Active Trip | [02-road-intelligence](02-road-intelligence.png) · 5 | Status, map, speed, stop | GlassStatusPill, SpeedIndicator | Drive → summary | tracking |
| RM-11 | Trip Summary | [03-trip-history](03-trip-history.png) · 1 | Post-trip totals | MetricGroup, SurfaceCard | Drive → history or RM-35 | completed trip |
| RM-12 | Trip Detail | [03-trip-history](03-trip-history.png) · 2 | Trip overview and metrics | SurfaceCard, MetricGroup | History → replay | trip record |
| RM-13 | Trip Replay | [03-trip-history](03-trip-history.png) · 3 | Map and playback | SimulatedMap, controls | Back to detail | recorded samples |
| RM-14 | Monthly Report | [03-trip-history](03-trip-history.png) · 4 | Monthly totals and chart | MetricGroup, chart | Back to history | aggregates |
| RM-15 | GPS Simulator | [03-trip-history](03-trip-history.png) · 5 | Developer scenario controls | GlassButton, SurfaceCard | Development only | simulation engine |
| RM-16 | Location Search | [04-route-planning](04-route-planning.png) · 1 | Map, search sheet, recent places | GlassSearchBar, GlassBottomSheet | Routes → comparison | local places |
| RM-17 | Route Comparison | [04-route-planning](04-route-planning.png) · 2 | Endpoints, map, alternatives | Filters, RouteCard | Routes → RM-18 or Driving Preparation | routing |
| RM-18 | Route Preview | [04-route-planning](04-route-planning.png) · 3 | Map, totals, milestones | MetricGroup, ListItem | Back to comparison | route geometry |
| RM-19 | Saved Routes | [04-route-planning](04-route-planning.png) · 4 | Filters, thumbnails, saved list | Filters, RouteCard | Routes → preview | local storage |
| RM-20 | Driving Profile | [04-route-planning](04-route-planning.png) · 5 | Car, preferences, options | SurfaceCard, ListItem | Back to profile | route preferences |
| RM-21 | Vehicle Settings | [05-settings](05-settings.png) · 1 | Vehicle image, metrics, details | MetricGroup, ListItem | Back to profile | vehicle data |
| RM-22 | Automation | [05-settings](05-settings.png) · 2 | Auto-start and stop options | SurfaceCard, toggles | Back to profile | Bluetooth |
| RM-23 | Voice Settings | [05-settings](05-settings.png) · 3 | Language and alert options | ListItem, toggles | Back to profile | speech |
| RM-24 | Appearance | [05-settings](05-settings.png) · 4 | Theme selector, read-only display and map values | SurfaceCard, controls | Back to profile | preferences |
| RM-25 | Privacy and Backup | [05-settings](05-settings.png) · 5 | Local overview, backup, import/export, delete and reset | ListItem, SurfaceCard | Back to profile | storage, permissions |

## Driving Preparation · pre-drive hub

H05 and H06 are resolved. RM-17 opens Hub directly. RM-08 opens the selected preview. Scoped edits preserve the active plan. [Evidence](../phase-2-final-resolution.md)

Phase 2H-2 corrected RM-02/RM-10 → RM-11 → RM-35 for mall trip 2, direction matching in RM-11–13 and the combined cost label in RM-18. [Checks](../testing.md) · [Comparisons](../screenshots/phase-2h-2/comparison/) · See the final review for current evidence.

Phase 2G-3 is implemented and visually approved. RM-18 links to RM-33–35. RM-06 opens the active plan’s progress. RM-11 opens the linked trip’s progress. [Checks](../testing.md) · [Comparisons](../screenshots/phase-2g-3/comparison/)

Phase 2G-2 implementation is ready for visual review. The user authorized it while 2G-1 approval was pending. Android functional checks and individual visual comparisons are recorded separately in [testing](../testing.md). All four 2G-2 views received explicit approval.

[07-driving-preparation](07-driving-preparation.png) is the approved hub for the selected route. It is a shared entry point outside the numbered RM-01–35 sequence. The overview pairs a media preview with route metrics. Four sections cover preparation, route details, key points and learning statistics. Eight tiles and a full-width progress card lead to the learning features. The difficulty summary links to RM-26.

- RM-03 Routes → RM-16 Location Search → RM-17 Route Comparison → RM-18 Route Preview → Driving Preparation → RM-26 through RM-34. Preserve the existing RM-18 preview path. Keep the selected route when returning to the hub.
- RM-11 Trip Summary → RM-35 Route Learning Progress. The hub also links to RM-35 through its progress card.
- Keep the five-tab floating navigation. Preparation stays under Routes. Progress opened from a trip returns to that summary.

## Requirement traceability

Phases are planned targets. See the evidence index for Android checks. Composite references identify a complete panel within a collection. Positions count from the left. Hub means Driving Preparation. RM-15 is development-only. RM-32 is user-facing pre-drive practice.

| Requirement | Feature | Screen | Reference | Position | Parent | Design | Phase | Data | Implementation | Verification |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-01 | Home Dashboard | RM-01 | [01-core-screens.png](01-core-screens.png) | 1 | root | DESIGN_APPROVED | 2 | trips, costs | MOCK_IMPLEMENTED | Functional and emulator verified · [Visual review](../screenshots/phase-2b-final/comparison/home.png) · User approved |
| FR-02 | Drive | RM-02 | [01-core-screens.png](01-core-screens.png) | 2 | root | DESIGN_APPROVED | 2 | GPS, tracking | MOCK_IMPLEMENTED | Functional and emulator verified · [Visual review](../screenshots/phase-2b-final/comparison/drive.png) · User approved |
| FR-06 | Routes | RM-03 | [01-core-screens.png](01-core-screens.png) | 3 | root | DESIGN_APPROVED | 2 | routing | MOCK_IMPLEMENTED | Functional and emulator verified · [Visual review](../screenshots/phase-2b-final/comparison/routes.png) · User approved |
| FR-04 | History | RM-04 | [01-core-screens.png](01-core-screens.png) | 4 | root | DESIGN_APPROVED | 2 | trip storage | MOCK_IMPLEMENTED | Functional and emulator verified · [Visual review](../screenshots/phase-2b-final/comparison/history.png) · User approved |
| FR-08 | Profile | RM-05 | [01-core-screens.png](01-core-screens.png) | 5 | root | DESIGN_APPROVED | 2 | vehicle preferences | MOCK_IMPLEMENTED | Functional and emulator verified · [Visual review](../screenshots/phase-2b-final/comparison/profile.png) · User approved |
| FR-05 | Road Knowledge | RM-06 | [02-road-intelligence.png](02-road-intelligence.png) | 1 | RM-03 | DESIGN_APPROVED | 6 | road history | MOCK_IMPLEMENTED | Emulator verified · [Comparison](../screenshots/phase-2c/comparison/knowledge.png) · User approved |
| FR-05 | Road Detail | RM-07 | [02-road-intelligence.png](02-road-intelligence.png) | 2 | RM-06 | DESIGN_APPROVED | 6 | road metadata | MOCK_IMPLEMENTED | Emulator verified · [Comparison](../screenshots/phase-2c/comparison/detail.png) · User approved |
| FR-05 | Frequent Routes | RM-08 | [02-road-intelligence.png](02-road-intelligence.png) | 3 | RM-03 | DESIGN_APPROVED | 6 | trip aggregation | MOCK_IMPLEMENTED | Emulator verified · [Comparison](../screenshots/phase-2c/comparison/frequent.png) · User approved |
| FR-06 | Driving Expenses | RM-09 | [02-road-intelligence.png](02-road-intelligence.png) | 4 | RM-04 | DESIGN_APPROVED | 7 | cost calculation | MOCK_IMPLEMENTED | Emulator verified · [Comparison](../screenshots/phase-2c/comparison/expenses.png) · User approved |
| FR-02 | Active Trip | RM-10 | [02-road-intelligence.png](02-road-intelligence.png) | 5 | RM-02 | DESIGN_APPROVED | 4 | tracking | MOCK_IMPLEMENTED | Emulator verified · [Comparison](../screenshots/phase-2c/comparison/active.png) · User approved |
| FR-04 | Trip Summary | RM-11 | [03-trip-history.png](03-trip-history.png) | 1 | RM-04/RM-10 | DESIGN_APPROVED | 5 | completed trip | MOCK_IMPLEMENTED | Functional verified · Emulator Light, Dark, System · [Comparison](../screenshots/phase-2d/comparison/summary.png) · User approved 2026-12-29 |
| FR-04 | Trip Detail | RM-12 | [03-trip-history.png](03-trip-history.png) | 2 | RM-04 | DESIGN_APPROVED | 5 | trip record | MOCK_IMPLEMENTED | Functional verified · Emulator Light, Dark, System · [Comparison](../screenshots/phase-2d/comparison/detail.png) · User approved 2026-12-29 |
| FR-04 | Trip Replay | RM-13 | [03-trip-history.png](03-trip-history.png) | 3 | RM-12 | DESIGN_APPROVED | 5 | recorded samples | MOCK_IMPLEMENTED | Functional verified · Emulator Light, Dark, System · [Comparison](../screenshots/phase-2d/comparison/replay.png) · User approved 2026-12-29 |
| FR-04 | Monthly Report | RM-14 | [03-trip-history.png](03-trip-history.png) | 4 | RM-04 | DESIGN_APPROVED | 5 | aggregates | MOCK_IMPLEMENTED | Functional verified · Emulator Light, Dark, System · [Comparison](../screenshots/phase-2d/comparison/report.png) · User approved 2026-12-29 |
| SIM | GPS Simulator | RM-15 | [03-trip-history.png](03-trip-history.png) | 5 | dev | DESIGN_APPROVED | 3 | simulation engine | MOCK_IMPLEMENTED | Functional verified · Emulator Light, Dark, System · [Comparison](../screenshots/phase-2d/comparison/simulator.png) · User approved 2026-12-29 |
| FR-06 | Location Search | RM-16 | [04-route-planning.png](04-route-planning.png) | 1 | RM-03 | DESIGN_APPROVED | 7 | local places | MOCK_IMPLEMENTED | Emulator Light, Dark, System · [Comparison](../screenshots/phase-2e-visual-qa/comparison/RM-16.png) · User approved |
| FR-06 | Route Comparison | RM-17 | [04-route-planning.png](04-route-planning.png) | 2 | RM-16 | DESIGN_APPROVED | 7 | routing | MOCK_IMPLEMENTED | Emulator Light, Dark, System · [Comparison](../screenshots/phase-2e-visual-qa/comparison/RM-17.png) · User approved |
| FR-07 | Route Preview | RM-18 | [04-route-planning.png](04-route-planning.png) | 3 | RM-17 | DESIGN_APPROVED | 7 | route geometry | MOCK_IMPLEMENTED | Emulator Light, Dark, System · [Comparison](../screenshots/phase-2e-visual-qa/comparison/RM-18.png) · User approved |
| FR-06 | Saved Routes | RM-19 | [04-route-planning.png](04-route-planning.png) | 4 | RM-03 | DESIGN_APPROVED | 7 | local storage | MOCK_IMPLEMENTED | Emulator Light, Dark, System · [Comparison](../screenshots/phase-2e-visual-qa/comparison/RM-19.png) · User approved |
| FR-08 | Driving Profile | RM-20 | [04-route-planning.png](04-route-planning.png) | 5 | RM-05 | DESIGN_APPROVED | 7 | route preferences | MOCK_IMPLEMENTED | Emulator Light, Dark, System · [Comparison](../screenshots/phase-2e-visual-qa/comparison/RM-20.png) · User approved |
| FR-08 | Vehicle Settings | RM-21 | [05-settings.png](05-settings.png) | 1 | RM-05 | DESIGN_APPROVED | 7 | vehicle data | MOCK_IMPLEMENTED | Android Light, Dark, System · [Comparison](../screenshots/phase-2f/comparison/RM-21.png) · User approved |
| FR-09 | Automation | RM-22 | [05-settings.png](05-settings.png) | 2 | RM-05 | DESIGN_APPROVED | 9 | Bluetooth | MOCK_IMPLEMENTED | Android Light, Dark, System · [Comparison](../screenshots/phase-2f/comparison/RM-22.png) · User approved |
| FR-10 | Voice Settings | RM-23 | [05-settings.png](05-settings.png) | 3 | RM-05 | DESIGN_APPROVED | 10 | speech | MOCK_IMPLEMENTED | Android Light, Dark, System · [Comparison](../screenshots/phase-2f/comparison/RM-23.png) · User approved |
| FR-08 | Appearance | RM-24 | [05-settings.png](05-settings.png) | 4 | RM-05 | DESIGN_APPROVED | 2 | preferences | MOCK_IMPLEMENTED | Android Light, Dark, System · [Comparison](../screenshots/phase-2f/comparison/RM-24.png) · User approved |
| FR-04 | Privacy and Backup | RM-25 | [05-settings.png](05-settings.png) | 5 | RM-05 | DESIGN_APPROVED | 5 | storage, permissions | MOCK_IMPLEMENTED | Android Light, Dark, System · [Comparison](../screenshots/phase-2f/comparison/RM-25.png) · User approved |
| FR-06 | Route Difficulty | RM-26 | [06-route-difficulty.png](06-route-difficulty.png) | full | Hub | DESIGN_APPROVED | 7 | route attributes, scoring rules | Implemented · 2G-1 | Android checked · user approved |
| FR-07 | Visual Learning | RM-27 | [08-visual-learning.png](08-visual-learning.png) | full | Hub | DESIGN_APPROVED | 8 | licensed imagery, signs, landmarks | Implemented · 2G-1 | Android checked · user approved |
| FR-07 | Critical Points | RM-28 | [09-critical-points-junction.png](09-critical-points-junction.png) | left | Hub | COMPOSITE_REFERENCE | 8 | verified checkpoints and distances | Implemented · 2G-1 | Android checked · user approved |
| FR-07 | Junction and Lane Preview | RM-29 | [09-critical-points-junction.png](09-critical-points-junction.png) | right | RM-28 | COMPOSITE_REFERENCE | 8 | verified junction and lane geometry | Implemented · 2G-1 | Android checked · user approved |
| FR-07 | Destination Preview | RM-30 | [10-destination-parking.png](10-destination-parking.png) | left | Hub | COMPOSITE_REFERENCE | 8 | verified access and pickup points | Implemented · 2G-2 | Android checked · user approved |
| FR-07 | Parking Guide | RM-31 | [10-destination-parking.png](10-destination-parking.png) | center | Hub / RM-30 | COMPOSITE_REFERENCE | 8 | parking source, fees, freshness | Implemented · 2G-2 | Android checked · user approved |
| FR-07 | Route Rehearsal | RM-32 | [11-route-rehearsal.png](11-route-rehearsal.png) | full | Hub | DESIGN_APPROVED | 8 | ordered route and checkpoints | Implemented · 2G-2 | Android checked · user approved |
| FR-06 | Departure Planner | RM-33 | [12-departure-planner.png](12-departure-planner.png) | full | Hub / RM-18 | DESIGN_APPROVED | 7 | duration, arrival, buffer | Implemented · 2G-3 | Android checked · user approved |
| FR-06 | Trip Cost Calculator | RM-34 | [13-trip-cost-calculator.png](13-trip-cost-calculator.png) | full | Hub / RM-18 | DESIGN_APPROVED | 7 | distance, consumption, price, toll source | Implemented · 2G-3 | Android checked · user approved |
| FR-05 | Route Learning Progress | RM-35 | [14-driving-learning-overview.png](14-driving-learning-overview.png) | bottom 4 | RM-11 / RM-06 / RM-18 / Hub | COMPOSITE_REFERENCE | 6 | local visits and route identity | Implemented · 2G-3 | Android checked · user approved |
| FR-07 | Driving Preparation Hub | Hub | [07-driving-preparation.png](07-driving-preparation.png) | full | RM-18/RM-17 | DESIGN_APPROVED | 7 | selected route | Implemented · 2G-1 | Android checked · user approved |
| FR-07 | Critical Point Detail | Point detail | [09-critical-points-junction.png](09-critical-points-junction.png) | center | RM-28 | COMPOSITE_REFERENCE | 8 | verified checkpoint and imagery | Implemented · 2G-1 | Android checked · user approved |
| FR-07 | Visual Learning Detail | Lesson detail | [08-visual-learning.png](08-visual-learning.png) | lesson rows only | RM-27 | CURRENT_VIEWER_APPROVED | 8 | authorized lesson media | Implemented · 2G-1 | Android checked · user approved |
| FR-07 | Parking Entrance Guide | Parking entrance | [10-destination-parking.png](10-destination-parking.png) | right | RM-30 / RM-31 | COMPOSITE_REFERENCE | 8 | verified entrance and floor plan | Implemented · 2G-2 | Android checked · user approved |

[14-driving-learning-overview.png](14-driving-learning-overview.png) also shows RM-27–31 in the top row, positions 1–5, and RM-32, RM-33, RM-34, RM-35 and RM-26 in the bottom row, positions 1–5. The individual references take precedence. RM-35 has only this composite panel. Visual Learning Detail uses a provisional image viewer. The user accepted the current viewer as the baseline.

History → RM-12 → RM-13 or RM-11 → RM-35. History also opens RM-14. Routes → RM-16 → RM-17 → RM-18 → Hub. Preserve direct access from RM-17. RM-28 opens point detail and RM-29. RM-30 opens RM-31 and the entrance guide. RM-27 opens lesson detail.

Optional AI coaching, widget, Android Auto, live traffic and external Street View remain DEFERRED for design and implementation. No runtime verification. See [requirements](../requirements.md) for provider constraints.
