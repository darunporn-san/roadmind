# Android coverage matrix

The [registry](../docs/design/screen-registry.md), [roadmap](../docs/roadmap.md), [navigation tests](../tests/unit/navigation.test.tsx) and [Phase 2 review](../docs/phase-2-final-resolution.md) define the scope. The matrix describes authored checks. See the execution report for observed results. RM-01–15 have visual approval. RM-16–35 and Hub are implemented with outstanding review decisions. All user data here is simulated.

| Views | Requirement and journey | Flow or gap |
| --- | --- | --- |
| RM-01–05 | FR-01/02/06/04 and Profile, cold entry, tabs and return, interruption and relaunch | smoke-startup, smoke-tabs, lifecycle |
| RM-01,06,07 | Home card, familiarity list, invalid road fallback | home-shortcut, road-error. Valid road detail pending |
| RM-01,08,09,18 | Frequent route filter, selected preview and expenses | home-frequent, home-expenses |
| RM-02,10,11 | FR-02, running mall sample, pause, background, resume, stop and summary | drive-session |
| RM-04,12,13,14 | FR-04, today's trips, all, detail, replay, report and deep link | trip-replay, history-report, deep-link |
| RM-15 | Development controls, scenario, start, pause, resume, stop and reset | gps-simulator, gps-interruption. Provider selection, malformed inputs and timing are covered in location.test.ts because RM-15 has no provider picker or importer |
| RM-01–05,15 | Release startup, tabs, History redirect, permissions and simulator visibility | release-navigation, release-redirect. Separate isolated package |
| RM-03,16–19, Hub | FR-06, route filter, comparison, preview, back, missing place and saved routes | route-preview, route-search, route-saved, route-hub |
| RM-20 | Driving profile preferences | profile-driving |
| RM-05,21–25 | Vehicle, invalid year, toggles, theme across navigation, simulated backup | profile-vehicle, vehicle-invalid, profile-automation, profile-voice, profile-theme, profile-backup |
| Hub, RM-26,27, lesson detail | FR-06/07, difficulty, lesson list, numbered pages, review and return | learning-difficulty, learning-lesson. Viewer provisional |
| RM-28,29, point detail | Critical points, junction and lane | Pending |
| RM-30,31, parking entrance | Destination, parking and entrance tabs | learning-parking |
| RM-32 | Rehearsal entry and return | learning-rehearsal. Timed checkpoints pending |
| RM-33–35 | Departure, cost and learning progress | Pending |

The 35 numbered views plus Hub, lesson detail, point detail and parking entrance make 39 implemented views. The matrix targets 33 views. Coverage counts require a successful screen assertion on Android. Settings and theme use React state for the current session. History has fixed trips and no empty-list fixture. Missing search results and invalid road IDs have explicit messages. The simulator UI uses preview records. Native GPS, real tracking, persistent recovery, Bluetooth, live traffic, storage, file operations and background recording remain future or deferred. Phase 4 is gated. No flow assumes those capabilities.

