# RoadMind Testing and Verification

Phase 4 · IN_PROGRESS. [Phase 2 closed](phase-2-closure.md), [Design Freeze active](design-freeze.md), Phase 3 closed. [User approval](phase-2-final-resolution.md) covers 2E, 2F, 2G, lesson detail and synthetic-first Phase 4.

P4-02 PASS. The [tracking engine](../src/core/tracking/engine.ts) processes mock and replay via shared intake. P4-03 partial, in-memory checkpoint and interrupted recovery verified. TypeScript and [77 Jest tests](../tests/unit/tracking.test.ts) in 9 suites passed. [Production export](overnight-audit/export-p4.log) passed with simulator and fixtures excluded.

**Final regression** — TypeScript passed. Jest passed 30 tests in seven suites. Native RoadMind_API_37 with Metro verified RM-11 → RM-35 → RM-17 → RM-16 → RM-17 → RM-18 and Back. Profile → RM-24 switched to Light and returned to System. [Results](phase-2-final-resolution.md)

## H05 execution · 2026-12-29

Native x86_64 RoadMind_API_37, existing debug APK with Metro, Dark mode. No rebuild. [Comparison](screenshots/h05-comparison-back.png) → [Hub](screenshots/h05-hub2.png) retained 58 min, 34.2 km and ฿40. Back restored selection. Economy → [Hub](screenshots/h05-economy.png) retained 75 min, 32.1 km and ฿0. Existing card → [fastest preview](screenshots/h05-card.png) showed 45 min, 36.5 km and ฿90.
[Frequent](screenshots/h05-expanded.png) → [work](screenshots/h05-preview2.png) → [back](screenshots/h05-back.png) retained expansion. [Return](screenshots/h05-return.png) → [home](screenshots/h05-return-preview.png) showed reversed endpoints, 65 min, 35.1 km and ฿40. Preview uses planned values. No fatal or React Native JS errors in sampled logs. TypeScript passed. Jest 29/29 across seven suites including navigation.
Targeted visual check against approved 02, 04 and 07 references in Dark mode. Existing layouts retained with a road icon in the RM-17 header action slot. Expo debug overlay partially covers the icon. Light and System were not repeated. Prior visual evidence retained.


## Phase 2 native build recovery · 2026-12-29

**Build** — PowerShell split the unquoted dotted Gradle argument. A probe showed an empty string for `project.android` alongside the registered Android library extension. Quoting the full argument restored the extension and Expo config generation. Online resolution populated the missing debug dependencies. Windows Ninja then exceeded 260 characters. The [build script](../scripts/build-android-debug.ps1) maps the project temporarily to R: for the Gradle cache and CMake staging. The [init script](../scripts/android-debug.init.gradle) sets object path limits of 220 for the app and 128 for libraries.

**Result** — Windows, JDK 17, Gradle 9.4.1, existing working tree. `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/build-android-debug.ps1 -Offline` completed `:app:assembleDebug` in 3m 3s with deprecation warnings. The x86_64 test APK was 89,047,949 bytes at `android/app/build/intermediates/apk/debug/app-debug.apk`.

**Native smoke** — ADB installed with `-r -t` on RoadMind_API_37. Declined nearby-device access, connected to Metro on 8082 and reopened `com.roadmind.app/.MainActivity`. Verified Thai [Home](screenshots/phase-2-native-recovery/home.png) → [Routes](screenshots/phase-2-native-recovery/routes.png) → Home in Dark mode. The development menu control overlays the upper right. No fatal error in sampled logs. This was a functional smoke test. Earlier visual review stands.

**Checks** — `npm.cmd run typecheck` passed. `npm.cmd test -- --runInBand` passed 29 tests across seven suites.

## Phase 2H-3 · 2026-12-29

**Technical** — `npm.cmd run typecheck` passed. No lint script configured. `npm.cmd test -- --runInBand` passed 29 tests in seven suites, zero failed or skipped.

**Android build** — From android with local SDK and project Gradle home, `./gradlew.bat :app:assembleDebug --offline -Pandroid.injected.build.abi=x86_64 -PreactNativeArchitectures=x86_64 -I short-path.init.gradle --console=plain` failed configuring expo-constants under expo-autolinking. Gradle reported `No such property: libraryVariants for class: java.lang.String` and obsolete variant API warnings. Build integration blocker before app compilation. No configuration changes.

**Runtime** — A fresh Expo Go connection on 8098 failed with a stream error. Reopened the existing RoadMind Metro session on 8082 successfully. No fatal app error observed in the sampled log. Verified five tabs, restart, active entry, preview → hub → lesson → progress, road detail, alert dismissal, report and expenses. H05 reproduced. Reused earlier checks for unchanged interactions. [Results](phase-2-closure.md)

**Visual** — [Index](screenshots/phase-2h-3/index.md) covers 39 views. Checked 16 new pairs and 23 earlier pairs. System followed night mode changes. Light and Dark evidence reused. No dedicated lesson detail design. No physical-device verification.

**Approval** — Pending. Phase 2 remains open.

## Phase 2H-2 · 2026-12-29

**Functional** — npm.cmd run typecheck passed. npm.cmd test -- --runInBand tests/unit/history.test.ts tests/unit/planningProgress.test.ts tests/unit/intelligence.test.ts passed 16 tests in three suites. Full regression reserved for 2H-3.

Android RoadMind_API_37 in Expo Go. Drive stop in Light and Active Trip stop in Dark opened the mall summary. System followed Android night mode on and off. Summary showed 12 km, 24 minutes and ฿0 toll. Progress showed 72%, six visits and one drive. Detail opened replay at 00:00 with 24:00 duration. Routes retained the work destination.

At 12.2 km/L and ฿35/L, preview showed ฿138 and ฿92. At 10 km/L and ฿40/L, preview showed ฿177 and ฿128, matching rounded calculator totals of ฿176.80 and ฿128.40. No physical-device checks.

**Visual** — [Captures](screenshots/phase-2h-2/) · [Comparisons](screenshots/phase-2h-2/comparison/) show reference, earlier capture and current capture. Earlier samples use different routes. Inspected RM-11–13, RM-18 including its scrolled label, and RM-35. The corrected label fits. The detail button needs a short scroll. Schematic maps, Android chrome and weekly counts remain documented differences. No new asset blocker.

**Approval** — Updated evidence pending review. No phase closure.

## Phase 2G-3 · 2026-12-29

**Implementation** — RM-33 saves a departure plan per ordered route and alternative. RM-34 uses shared vehicle settings and fuel calculation. RM-35 reads mock trip links, direction-specific visits and preparation reviews. Missing history displays as unknown. Session state resets on reload.

**Functional** — TypeScript passed. Jest passed 28 tests across 7 suites. After scoping history navigation, TypeScript and 11 tests in the planning and rehearsal suites passed. Unit checks covered Bangkok year rollover, custom rates, invalid inputs, one-time charges, checkpoint deduplication and unchanged trip, expense and visit fixtures.

- Android RoadMind_API_37, Expo Go, 1080 × 2400. Checked Light, Dark and System with night mode on and off. Checked hub, preview, Road Knowledge, Trip Summary and back. The return trip showed 90% while Routes retained the outbound selection.
- RM-33 changed arrival from 29 Dec 09:00 to 30 Dec 09:01. With 58 minutes driving and two 5-minute buffers, departure changed to 07:53. Reopening restored one checked item and the saved time.
- RM-34 showed ฿98.11 fuel plus ฿40 toll. A ฿20 parking charge gave ฿296.23 round trip, including ฿80 toll and 68.4 km. Zero efficiency suppressed totals. The economy option showed ฿92.09 one way with no toll.
- RM-35 changed from 0% to 8% after one lesson, with familiarity at 92% and visits at 15. The outbound sample links 11 trips, 200 km and 341 minutes. Segment counts cover the directional mock road set. The route score is a separate history fixture. No physical-device evidence.

**Visual** — Inspected individual references, Light captures and scrolled details side by side. Checked other themes against the same layouts. [Captures](screenshots/phase-2g-3/) · [RM-33](screenshots/phase-2g-3/comparison/RM-33.png) · [RM-34](screenshots/phase-2g-3/comparison/RM-34.png) · [RM-35](screenshots/phase-2g-3/comparison/RM-35.png)

- Android typography, safe areas, Expo Go gear, shared icons and taller controls differ. Lower actions require scrolling. All references present. Separate car photo, map art and custom pictograms unavailable. Used the existing illustration and schematic map.
- RM-33 uses buffer controls in the traffic and weather slots, plus a save action. RM-34 places fixed charges and comparison below totals. Calculated values differ from the reference. RM-35 uses the fourth lower panel of 14. Enlarged the familiarity ring and added distance after review. Weekly trip counts replace the unavailable score history. Separate preparation progress and tasks extend the page.

**Approval** — Pending for RM-33–35. The user authorized 2G-3 with 2G-2 pending. Earlier approvals and the deferred 2F audit remain in force.

## Phase 2G-2 · 2026-12-29

**Implementation** — Local destination and parking fixtures, four-step entrance guide and planned route rehearsal. Reuses planning geometry, preparation checkpoints, RM-13 slider and clock, shared maps, glass and navigation. One rehearsal adds one item to the preparation total. Parking availability is unknown.

**Functional** — `npm.cmd run typecheck` passed. `npm.cmd test -- --runInBand` passed 18 tests in six suites. The rehearsal test checks all alternatives, endpoint clamping, checkpoint pauses, completion, familiarity and unchanged trip fixtures.

Android RoadMind_API_37, Expo Go, 1080 × 2400. [Captures](screenshots/phase-2g-2/)

- Opened all three hub tiles, checked back navigation, arrival map, direct entrance link, parking map, P1 and P2, step selection and illustration tabs.
- Checked play, pause, restart, previous, next, timeline taps, 1×, 2× and 4×. Resuming near the end changed preparation from 0/13 to 1/13 with familiarity at 72%. Switching from work to Future Park restored 0/13 with 12.4 km and 24 minutes on the familiar alternative. History uses fixed sample records. Rehearsal writes only to preparation state.
- Checked Light, Dark and System with Android night mode on and off. Restored Light and Android night mode on. No physical-device checks.

**Visual** — Inspected individual Light comparisons against 10 left, center and right and 11 full. Checked 07, 14 and 01 for hub and tab continuity. Corrected marker overlap and tightened RM-32 spacing. Reviewed Dark and System captures without a separate dark reference. [Comparisons](screenshots/phase-2g-2/comparison/)

Standalone building, garage, entrance and road photos, exact map artwork and custom pictograms were unavailable. Local illustrations replace photos. The selected destination and route determine the labels and metrics. Android uses one back control, shared icons, a simplified floor plan, 10 difficulty segments, step navigation and restart controls. The Expo Go overlay, typography, card spacing and map shape differ from the references.

**Approval** — Pending for RM-30–32 and Parking Entrance Guide. The user authorized 2G-2 while 2G-1 review was pending. Phase 2E remains pending and 2F remains DEFERRED_BY_USER. The user separately authorized 2G-3.

## Phase 2G-1 · 2026-12-29

On 2026-12-29 the user authorized Phase 2G-1 despite pending Phase 2E visual review and deferred Phase 2F (DEFERRED_BY_USER). This overrides earlier gate records. Existing settings and planning remain available.

**Implementation** — In-memory mock preparation with five lessons and seven checkpoints for toll routes. Toll-free routes omit the two expressway points. The ten-point exercise sums five fixture contributions. RM-18 retains its existing 100-point estimate. Reviews never write to trip history or familiarity.

**Functional** — TypeScript passed. Jest passed 17 tests in five suites. RoadMind_API_37, Expo Go, 1080 × 2400. [Captures](screenshots/phase-2g-1/)

- Routes → comparison → preview → hub. Checked fastest, familiar and economy alternatives. Familiar retained 34.2 km, 58 min, ฿40 toll and 92% familiarity. Economy retained 32.1 km, 75 min, ฿0 toll and 58% familiarity.
- Checked the 3/10 breakdown, map selection, point list, expressway filter, detail, lane example switch, previous/next and back. Reviewed one sign lesson and one junction. Learning reached 20% and the hub showed 2/12. Economy showed 0/10. Returning to familiar restored 2/12. Checked the destination placeholder.
- Checked Light and Dark and switched Android night mode in System. No physical-device or native map evidence.

**Visual** — Compared each individual reference with Light on Android. Checked headers, cards, maps, illustrations, typography, spacing, colors, glass, icons, actions, insets and floating tabs. Tightened the hub and summary rows, corrected lane direction and updated the progress ring. [Comparisons](screenshots/phase-2g-1/comparison/)

- Hub — Two-column media and metrics, eight tiles and progress. Scroll slightly for the bottom action. Static mock art replaces video.
- RM-26 — Schematic map and seven markers. The lower breakdown and study button require scrolling.
- RM-27 — Five static lessons with binary review status. Detail comparison uses the sign lesson row because a full detail design is pending.
- RM-28 and detail — Generic simulated categories, numbered markers and status. The full map follows the list. The detail uses a simplified junction illustration.
- RM-29 — Left-hand traffic mock diagrams, example toggle and review controls. No real lane guidance.

All required reference files were present. Standalone road photos, video, exact map art and custom pictograms were unavailable. Local illustrations and existing icons substitute. Android typography, system bars, Expo Go overlay, header actions and card density differ. No separate dark reference.

**Approval** — Pending. Phase 2G-2 was separately authorized.

## Phase 2F · Visual review pending · RM-21–25

**Functional verification** — 2026-12-29. TypeScript passed. Jest passed 17 tests in five suites including vehicle validation and cost propagation. Android RoadMind_API_37 in Expo Go, 1080 × 2400 at 420 dpi. [Captures](screenshots/phase-2f/)

- Profile opened all five screens, including both privacy entries. Checked back and tab navigation, the pencil, six vehicle inputs, save and Profile updates. At 10 km/L and ฿40/L, fuel was ฿400/100 km. The 34 km trip totaled ฿176 including ฿40 toll. Expenses and monthly report showed ฿1,794 including ฿80 toll. Route preview showed ฿177 for 34.2 km including ฿40 toll. The separate core sample changed from ฿1,840 to ฿2,324.70 by the same fuel delta.
- Toggled all four automation preferences and selected five minutes. Changed all five voice switches and previewed Thai text at 1.25×. Toggled backup reminder, confirmed simulated export and import, canceled and confirmed history deletion and confirmed reset. History still showed 24 trips.
- Light and Dark applied immediately. System followed Android night mode off and on. Reload restored defaults. Regression spot checks covered all five tabs, road knowledge, expenses, trip detail, replay entry, summary, report, route comparison, preview and driving profile. No physical-device tests.

**Visual verification** — Compared each 05 panel with its Light capture and checked all five Dark and System captures. Used 01 for Profile and tab continuity. No dark reference. Increased row heights and switch sizes and shortened the automation notice after first review. Android insets, Expo Go overlay, platform typography and taller aspect ratio differ. The exact car photo, header artwork and custom pictograms were unavailable separately. Used the existing Camry illustration, local schematic map and shared icons.

| Screen | Remaining differences |
|---|---|
| [RM-21](screenshots/phase-2f/comparison/RM-21.png) | 35 L sample tank, fuel label and inactive maintenance and document rows |
| [RM-22](screenshots/phase-2f/comparison/RM-22.png) | Car badge, simulated Bluetooth disconnect, minimum trip duration and background switch in place of connected status, parking timer and exclusions |
| [RM-23](screenshots/phase-2f/comparison/RM-23.png) | Speaker badge, fixed Thai language and added speed selector |
| [RM-24](screenshots/phase-2f/comparison/RM-24.png) | Theme cards work. Font, glass and map rows are informational. Glass uses existing 92% Light and 94% Dark tokens |
| [RM-25](screenshots/phase-2f/comparison/RM-25.png) | Local overview, backup reminder and separate delete/reset actions. Usage collection off. No permission request |

Both database-design.md and backup-strategy.md were reviewed. Settings are session-only. No native automation, speech, file operations or actual deletion. Visual approval pending.

## Phase 2E · VISUAL_APPROVAL_PENDING · RM-16–20

The user rejected the first visual submission. On 2026-12-29, the corrected screens were checked on RoadMind_API_37 in Expo Go. TypeScript passed and all 16 Jest tests passed in five suites. Functional checks and visual status are separate.

[Before](screenshots/phase-2e-visual-qa/before/) · [After](screenshots/phase-2e-visual-qa/after/) · [Comparisons](screenshots/phase-2e-visual-qa/comparison/). Each comparison shows the individual 04 panel, an emulator capture before correction and the corrected Light screen at equal display height. RM-17 before shows a different destination. RM-18 before uses Dark because the old Light capture showed comparison. The 01 reference guided tab styling and theme tokens.

| Screen | Before and correction | Remaining differences |
|---|---|---|
| RM-16 | Detached input and oversized location button replaced by a rounded sheet, compact locator, shortcut cards and recent rows | Schematic roads, back link, Android input and approximate heart icon |
| RM-17 | Stacked times and static map replaced by two-column cards, icon filters, route paths, markers and time badges | Recommendation follows profile. Icons and map detail differ |
| RM-18 | Separate map, vertical totals and two visible steps replaced by a full-width map, overlay controls, compact totals and four connected milestones | Schematic geometry and Android controls. Scroll to cost and save |
| RM-19 | Bottom add button and repeated paths replaced by a header plus, varied miniature paths and familiarity badges | Thumbnail roads and icons approximate the reference |
| RM-20 | Outline car, small selection dots and clipped options replaced by a gradient vehicle panel, larger radio controls and divided rows | Generated Camry differs from the reference photo. Android switches and icons differ |

Current visual approval is pending under the user override. The exact map artwork, brand symbol, several pictograms and vehicle photo were missing as separate assets. Original local map backgrounds, existing icons and a generated transparent car illustration are used. Android status and gesture insets, Thai typography, shadows and floating tabs follow the app. Dark and System were inspected for consistency with the emulator set to dark. There is no approved dark reference.

Checked tab entry, search shortcuts, route selection, preview controls, scrolling, saved-list access and theme switching. The earlier Phase 2E run verified typed search, endpoint swapping, saving, renaming, removal and preference changes. Plans reset on reload. U-turn and narrow-road switches store preferences only. No physical-device evidence.

Compared Home, Expenses and Trip Detail against prior dark captures. Their layouts matched. The shared Page header and tighter spacing are opt-in for planning only. These were spot checks across 2B–2D.

## Phase 2D · RM-11–15 · APPROVED

- Implementation — Mock Trip Summary, Trip Detail, Trip Replay, Monthly Report and development-only GPS Simulator UI. History opens detail and report. Drive and Active Trip stop open the first completed sample. Related trips open selected detail. Detail opens replay and summary. The simulator is accessible from development History and redirects to History in the release preview.
- Functional verification — TypeScript passed. Jest passed 16 tests in 5 suites. Verified stop → summary, History → detail → replay, timeline scrolling, replay seek, speed, play, pause and reset, monthly filtering, simulator scenario and status controls, speed, heading and reset. Checked the five existing Phase 2C routes. Simulator controls and status are local. Progress is manually adjustable.
- Android verification — RoadMind_API_37 emulator, 1080×2400, 420 dpi. Reused Phase 2C native APK with Expo Android bundle, aligned, signed and installed using the existing debug key. Checked release redirect and used development bundle for five-screen review. Restored System mode with Android night mode enabled. No physical-device testing.
- Visual verification — Compared all five Light captures with approved 03 panels. Reviewed Dark and System captures. [Screenshots](screenshots/phase-2d/) · [Comparisons](screenshots/phase-2d/comparison/). Android headers, shared icons, schematic maps and simplified pins replace reference chrome, custom symbols, street tiles and labels. Detail timeline and report learning card scroll below first viewport. Report filters fixed December sample by destination group. Simulator includes heading, accuracy and scenario selection. Sharing, saving routes, fullscreen and additional settings remain outside this phase.
- Data — src/shared/history/records.ts separates simulated TripPoint samples from projected TripSegment geometry. The 24 December samples total 428.5 km, 12 h 18 min, ฿1,229.30 fuel and ฿80 tolls. RM-11 uses the 34 km, 58 min fixture rather than the active preview’s 12.4 km. RM-04 retains its approved ฿1,840 illustration. No GPS, SQLite, map provider, tracking or simulation engine.
- User approval — Phase 2C explicitly approved for RM-06–10. Phase 2D explicitly approved for RM-11–15 on 2026-12-29.

## Phase 2C · RM-06–10 · COMPLETED

- Implementation — Road Knowledge, Road Detail, Frequent Routes, Driving Expenses and Active Trip use simulated data. Home links to knowledge, frequent routes and expenses. Drive opens Active Trip. Related trips show a summary dialog. Full trip details and route preview are planned.
- Files — Five routes in src/app, src/shared/intelligence, shared TabStyle, DesignPreview, PreviewParts, root and tab layouts, tests/unit/intelligence.test.ts and navigation.test.tsx. Reused theme, glass, floating navigation, map assets, filters, metrics and speed gauge.
- Contracts — Trip, TripPoint, TripSegment, RoadSegment, RoadVisit, RoadFamiliarity, FrequentRoute, FrequentRouteTrip, TripExpense and SavedPlace. Raw GPS and matched records are separate types. Future storage needs SQLite, real matching and provider inputs. No live tracking.
- Functional verification — TypeScript passed. Jest passed 14 tests in 4 suites. Verified road search and filters, route variants and selection, back navigation, trip summaries, shared pause/resume/stop/restart and all five core tabs. Monthly 428.5 km at 12.2 km/L and ฿35/L gives ฿1,229.30 fuel plus ฿80 mock tolls. Today ฿137.54, seven days ฿407.05. All estimates. Phase 2B Home and History retain their original ฿1,840 sample.
- Emulator verification — RoadMind_API_37, 1080×2400 at 420 dpi. All five screens reviewed in Light, Dark and System. Restored night mode. Gradle native rebuild hit a Windows header path limit. Built the release JS bundle, reused the Phase 2B APK native libraries, aligned, signed and verified the local test APK and installed it. No physical-device testing.
- Visual verification — [Screenshots](screenshots/phase-2c/) and [comparisons](screenshots/phase-2c/comparison/). Crops in design/crops. Maps are schematic. No detailed road tiles, location imagery or custom fuel illustration. Smaller type, simplified controls, back headers, mock counts and calculated charts differ from 02. Related history scrolls below the first viewport.
- User approval — Explicit visual approval received from the user for RM-06 through RM-10 on 2026-12-29. Phase 2C complete. Phase 2D authorized.

## Phase 2B · 2026-12-29 · APPROVED

- Implementation — RM-01–05 use existing mock screens in all builds. Removed the development-only tab gates. Drive uses map-first guidance and a zero-speed gauge. Profile uses a theme modal. Other settings remain planned.
- Functional verification — TypeScript passed. Jest passed 11 tests in 3 suites. Verified five tabs, Home to Drive, pause/resume/stop/restart, route filters, card selection, endpoint swap and history filters. Easy and Familiar share a mock route. Month and All share the December dataset.
- Emulator verification — Standalone x86_64 release APK, com.roadmind.app, RoadMind_API_37 at 1080×2400, 420 dpi. Light, Dark and System switched without restart. Restored Android night mode.
- Visual verification — Reviewed Thai text, icons, navigation, safe areas, map, glass and cards against 01 and 05. [Screenshots](screenshots/phase-2b-final/) and [comparisons](screenshots/phase-2b-final/comparison/). Schematic maps, outline car, teal bars, smaller type and icons, simplified Drive controls and modal appearance selector remain. No standalone vehicle photograph or detailed road tiles.
- User approval — Explicitly approved RM-01 through RM-05 in this conversation. Phase 2C authorized.

## Evidence policy

| Level | Evidence required |
|---|---|
| `NOT_TESTED` | No qualifying execution yet |
| `MOCK_VERIFIED` | Deterministic mocked provider/contract behavior passed; no real native claim |
| `UNIT_TEST_VERIFIED` | Relevant unit tests passed on the changed logic |
| `INTEGRATION_VERIFIED` | Real local integration such as SQLite/filesystem/provider composition passed, with external services controlled |
| `EMULATOR_VERIFIED` | Actual Android development build and scenario executed on a recorded AVD |
| `PHYSICAL_DEVICE_VERIFIED` | Actual scenario passed on a recorded physical device/build; required for real-world production claims |

A higher label does not replace applicable lower-level tests. Jest's `jest-expo` preset mocks Expo native code, so Jest success is not emulator or physical-device evidence. Emulator GPS simulation is not real GPS evidence. Record commands, date, build/commit, environment, result, and limitations. Never convert a skipped/deferred test into a pass.

## Test strategy by layer

1. **Pure unit tests (every relevant change):** tracking state machine, sampling/filter policy, distance/duration, statistics, scoring, familiarity, fuel estimates, import validation, permissions state mapping, redaction, and formatting.
2. **Component tests:** React Native Testing Library for user-visible states and interactions; avoid snapshot-only coverage. Include accessibility labels, theme, empty/error/denied states, and Thai/English string expansion where implemented.
3. **Integration tests:** real SQLite test database, migrations/upgrades/rollbacks where supported, transactions, repositories, active-trip recovery, export/import round trips, provider composition, and offline behavior. No production personal database.
4. **Deterministic simulation tests:** fixed timestamps/fixtures through the same engine as native samples; 1x/2x/5x/10x replay changes scheduling only, not calculated results.
5. **Android Emulator tests:** development-build launch, ADB simulated location, permission denial/revocation, process recreation, offline mode, map rendering, notification/service behavior when implemented, and performance smoke checks.
6. **End-to-end tests:** add Maestro only when critical flows stabilize; cover start/pause/resume/stop, save/reopen, history/detail/replay, delete confirmation, and export/import. E2E does not replace unit/integration tests.
7. **Physical-device tests:** required for real GPS, road matching, background/screen-off reliability, OEM restrictions, Bluetooth/activity, battery, voice, and real-world performance.

Run changed tests first. Run broader regression at phase boundaries, dependency upgrades, schema changes, and release candidates. Documentation-only changes do not require the full app suite. Tests must not call public OSM/Nominatim/OSRM services; use contract fixtures and mocked HTTP.

## Required deterministic fixture matrix

| Area | Minimum scenarios | Expected assertions |
|---|---|---|
| Lifecycle | Start, pause, resume, stop, repeated commands, process recreation | Valid state, no duplicate trip/samples, honest recovery state |
| Normal motion | City/highway routes with known coordinates/timestamps | Distance/duration/polyline within documented tolerance |
| Stationary | Accuracy drift while stopped | No meaningful false distance under configured policy; raw samples retained |
| Duplicates | Identical timestamp/coordinates and repeated sequence | Idempotent ingestion and stable totals |
| GPS jump | Impossible speed/teleport/return | Flag/reject according to policy; no silent fabricated segment |
| Low accuracy | Accuracy above threshold, then recovery | Quality state and conservative processing |
| Signal loss | Gap, stale last-known, permission revocation | Gap explicit; no interpolation presented as measured GPS |
| Timing | Out-of-order samples, clock changes, accelerated replay | Deterministic ordering policy; no negative duration |
| Offline | Airplane mode throughout trip | Local recording/history/replay work; provider failure isolated |
| Interruption | Crash/restart during active and paused trip | Transactional recovery and user-visible interrupted state |
| Import | Valid/invalid GPX, GeoJSON, JSON; malicious oversized input | Schema errors, no partial import, no code/path execution |
| Roads | Parallel, elevated/ground, highway/frontage, unnamed/ambiguous | Uncertainty retained; no forced nearest-road claim |
| Routes | No route, alternatives, missing toll/traffic, provider timeout | Deterministic ranking; unknown fields labeled; no per-sample calls |
| Database | Empty create, each upgrade, FK violation, migration interruption | No destructive drift or partial migration; expected data preserved |
| Privacy | Logs, export, AI-disabled default, provider payloads | No sensitive coordinate logs or default external AI transmission |

Fixtures are synthetic and labeled. Store expected values independently of the implementation formula where practical. Include source/license metadata for any real-road fixture; do not copy restricted imagery or map data.

## Phase-specific verification

- **Phase 1:** environment versions, reproducible install/build, development-build launch, `expo-doctor`, typecheck, unit test, native MapLibre smoke test if selected.
- **Phase 2:** navigation/component states, dark/light, accessibility and mock-label checks.
- **Phase 3:** mock/replay parity, deterministic fixture matrix, GPX/GeoJSON/JSON import, production exclusion of simulator.
- **Phase 4:** real native foreground adapter with emulator location, permission denial, low accuracy/signal loss, process recreation, live-map correctness, offline trip.
- **Phase 5:** real SQLite integration, migrations, transactional sample batches, history/detail/replay consistency, export/import, deletion and interrupted recovery.
- **Phase 6+:** map-matching ambiguity, road-count correctness, route scoring/provider failures, imagery licensing, automation false triggers, AI-off regression.

## Deferred physical-device tests — NOT_TESTED

Do not mark any item passed until executed on a physical Android device. Record device model, Android/OEM version, build, GPS conditions, battery settings, and evidence.

- [ ] Real GPS accuracy, drift, tunnel/urban-canyon loss, and recovery.
- [ ] Real road map matching, including parallel/elevated/frontage roads and unnamed roads.
- [ ] Screen-off tracking and foreground-service notification behavior.
- [ ] Background permission flow and behavior across supported Android versions.
- [ ] Process death/relaunch and force-stop behavior; verify limitations are explained.
- [ ] OEM battery optimization/autostart restrictions and user guidance.
- [ ] Bluetooth vehicle connection/disconnection and automatic trip start/stop.
- [ ] Activity-recognition false triggers, duplicate trips, and manual fallback.
- [ ] Battery consumption during representative short and long trips.
- [ ] Long-duration tracking, storage growth, thermal/performance behavior.
- [ ] Voice announcement timing/audibility and distraction assessment.
- [ ] Real-world offline behavior and provider switching.
- [ ] Export/import and backup restoration on a separate install.
- [ ] Representative real-world driving route replay and statistics sanity checks.

## Phase 0 verification performed

- Workspace inspection: directory empty; no `CLAUDE.md`, docs, source, or Git metadata.
- Read-only shell checks: Node/npm/Git/VS Code found; Java/JDK/Android tools not found.
- Windows/hardware inspection: Windows 11 Pro build 26300, 47.7 GB RAM, C: 279.5 GB free, hypervisor present.
- Official documentation consulted for current Expo/RN/Node/Android/MapLibre/OSM/OSRM/Nominatim compatibility and policies.
- No installation, app execution, emulator execution, unit test, or physical-device test was performed.
## Phase 2A visual redesign · 2026-12-29

TypeScript passed. Jest passed 11 tests across 3 suites, including tab navigation, theme and solid contrast pairs. Pixel 7 API 37.0 Expo Go on Windows, 1080×2400 at 420 dpi, default font and gesture navigation. Visually checked all five light previews, the circular speed gauge, three comparison paths and three history rows, Thai text, icons, bottom clearance, dark Home and opaque Home. Tapped layers to switch modes. At 840×1560 (320 dp) the first label was truncated. Reduced navigation margins and label size, removed metric icons at compact widths and verified all five labels and the last route after scrolling. Restored physical resolution and light mode.

Evidence in screenshots/phase-2a-redesign/. Touch sizes checked in styles. Native release, older API fallback, enlarged fonts, physical devices, measured pixel equivalence and contrast over arbitrary maps remain unverified.
