# RoadMind overnight quality audit · 30 December 2026

## Executive summary

**Phase 2 stays open. Phase 3 core acceptance holds. Phase 4 is NO-GO.** The 58-test baseline held, the Android debug app ran and the production JS redirect was verified. The release configuration uses debug signing and enables backups. Resolve these before distributing the app or storing real location records. No production edits, migrations, dependency changes, commits or approvals were made. The workspace already contained extensive uncommitted work.

## Results

| Task | Status | Evidence and limits |
|---|---|---|
| ON-01 | PASS | Reconciled records below. Closure decisions BLOCKED. |
| ON-02 | PASS | [TypeScript](ts.log), [Jest](jest.log), [export](export.log) exited 0. 8 suites, 58 passed, 105.639 s. Same baseline as progress. Lint SKIPPED because no configured command or ESLint config was found. |
| ON-03 | PASS | [Debug build](build-host.log), [emulator](adb-host.log) and captures below. Release runtime BLOCKED pending a safe isolated install. See final build result below. |
| ON-04 | PASS | [Inventory](inventory.md), [comparisons](panels.png) and graph below. Static reachability plus sampled Android interaction. |
| ON-05 | PASS | [Stress](stress.log), [bundle](bundle.log). Engine-level filtering remains future work. |
| ON-06 | FAIL | Release signing and backup policy need correction. Live advisory lookup BLOCKED by offline scope. |
| ON-07 | PASS | Measured export and simulation costs. Android memory trend BLOCKED by missing second sample. |
| ON-08 | BLOCKED | Ten named skills inspected. Numeric mapping unavailable. |
| ON-09 | PASS | [Foreground GPS plan](phase4-plan.md). Implementation BLOCKED. |

## ON-01 · Approval reconciliation

The current openings of [progress](../progress.md) and [handoff](../handoff.md) supersede their older Phase 3 holds. The [closure review](../phase-2-closure.md) preserves explicit approval of the earlier final UI and verification results. The [later resolution](../phase-2-final-resolution.md) records H05 direct navigation, H06 scoped route editing and H07 evidence reconciliation as resolved. Their older open/deferred labels describe the earlier review. H07 evidence completion leaves the lesson detail reference question open.

- [ ] Confirm 2E RM-16–20 scope, including the direct Hub action and scoped edits. Retain the pending override over conflicting registry entries.
- [ ] Decide 2F RM-21–25. Reopening review did not establish visual approval. The current handoff preserves the deferral.
- [ ] Confirm 2G RM-26–35, Hub and child views, including the updated scoped path. Decide whether to accept the provisional lesson viewer or provide a reference.
- [ ] Explicitly close Phase 2 and separately authorize freeze activation. Earlier 2B–2D approvals stand.
- [ ] Approve Phase 3 closure after reviewing the core results and agreeing on the outstanding tracking thresholds. Conditional GO covers simulation only.
- [ ] Separately authorize Phase 4, native dependencies and any proposed provider or visual changes.

This reconciliation is audit-only. Canonical records were preserved. The [roadmap](../roadmap.md) and closure document still contain stale Phase 3 holds. The historical evidence index labels RM-08 as a preview alert. Current source opens a selected preview from the expanded card, consistent with H05.

## ON-02 and ON-03 · Executed evidence

Commands were `npm.cmd run typecheck`, `npm.cmd test -- --runInBand` and local Expo `export --platform android --no-bytecode --dump-sourcemap --output-dir docs/overnight-audit/export`. The production export is uncompiled JS. The offline debug script used JDK 17 and cached Gradle 9.4.1. Sandbox [ADB](adb.log) and drive mapping failed. Host access recovered both. The x86_64 build took 48 seconds with 19 tasks executed and 402 up to date. ADB installed with `-r -t` on emulator-5554. No data clearing.

[Startup](startup.png) initially showed a blank frame, then the [development launcher](settled.png). Existing RoadMind Metro on 8098 loaded [Home](home.png). The app returned to [Home](finalhome.png) after testing. The filtered runtime log contained no matching warnings. This was an installed development build. No physical device, real GPS, background behavior or force-stop recovery was tested.

[Frequent Routes](list.png) → [Back](homeback.png), [Routes](routes2.png) → [Comparison](choice.png) → [Back](routeback.png), [History](history2.png) → [Trip detail](sim.png) → [Back](historyback.png) worked. The file sim.png is the third trip, reached by tapping before scrolling. [Profile](profile2.png) and [Drive](returned.png) rendered. After [scrolling](scroll.png), the simulator button opened [RM-15](simtap.png). [Start](running.png), [pause](paused.png) and [reset](reset.png) changed the labels and reset progress to 0%. The [development deep link](simulator.png) also worked. Short capture delays initially caught transitions. Longer waits produced the settled evidence.

The [first offline release build](release.log) failed after 7m 38s during app CMake compilation. Ninja reported a React Native header path over 260 characters. The generated build file already used R: for the cache, so the attempted path substitution made no change. The generated dependency index recorded the longer C: path. It was preserved as release-ninja-deps.bin before the [final retry](release-final.log).

**Release build PASS.** The final offline retry succeeded in 8m 48s with 40 tasks executed and 668 up to date. Android vital lint and R8 completed. Gradle warned about JVM metaspace exhaustion and daemon restart. The fresh x86_64 APK is at `android/app/build/intermediates/apk/release/app-release.apk` (30,583,859 bytes). The older outputs/apk file predates this run. The packaged Hermes bundle matched the scanned file by SHA-256, B9B8E0FA862B39A39A26F188D63BF47146A968BAEB1A8F434EDFB4C8A784D2BF. Runtime verification remains BLOCKED because the available emulator already has the same application ID and replacing the development build could affect its saved state.

## ON-04 · Navigation

The [generator](inventory.cjs) checked 26 route files and 13 preparation branches plus the default Hub. All 39 registry views mapped. The graph combines source inspection and prior evidence. Arrows show available paths, including parameterized routes.

```mermaid
flowchart TD
  Tabs --> RM01 & RM02 & RM03 & RM04 & RM05
  RM01 --> RM02 & RM06 & RM08 & RM09
  RM06 --> RM07 & RM35
  RM08 --> RM18
  RM02 --> RM10 & RM03 & RM11
  RM10 --> RM11
  RM04 --> RM12 & RM14 & RM15
  RM12 --> RM13 & RM11
  RM11 --> RM12 & RM35
  RM15 -->|release redirect| RM04
  RM03 --> RM16 & RM17 & RM19
  RM16 --> RM17
  RM19 --> RM18
  RM17 --> RM16 & RM18 & Hub
  RM18 --> Hub & RM35
  RM05 --> RM20 & RM21 & RM22 & RM23 & RM24 & RM25
  Hub --> RM26 & RM27 & RM28 & RM29 & RM30 & RM31 & RM32 & RM33 & RM34 & RM35
  RM27 --> Lesson
  RM28 --> Point
  Point --> RM29
  RM30 --> RM31 & Entrance & RM32
  RM31 --> Entrance
  RM34 --> RM21 & RM17
```

No orphan route, broken literal destination or dead end was established in the sampled paths. RM-15 is intentionally development-only. Back from cold deep links and all scoped edit combinations remain unverified. The [prior evidence index](../screenshots/phase-2h-3/index.md) covers the remaining views. Nine current dark captures were compared against light reference panels. The developer overlay, refresh banner and different sample trip limit pixel comparison. No new all-theme approval is implied.

## ON-05 and ON-07 · Simulation and performance

Run `node --expose-gc docs/overnight-audit/stress.cjs` and `node docs/overnight-audit/bundle.cjs`. Malformed objects, invalid coordinates, sparse arrays and reversed times were rejected. Invalid measurements became null with flags. Duplicate times preserved order. A one-hour gap emitted no intermediate points. Pause froze time, stop prevented delivery and restart reset the cursor. A valid-range extreme jump and 10,000 m/s passed intake. The future engine must flag implausible movement.

Two runs per provider delivered 86,401 points each over a virtual 24 hours. Per-provider hashes matched. Mock took 298 and 178 ms, replay 159 and 153 ms. Live heap deltas with inputs and provider retained were about 16.6 MB and 20.1 MB respectively. Peak process RSS was 199,460 KiB. These Node measurements include hashing, assertions and allocation. They do not establish device throughput or a leak.

JS was 1,833,170 bytes, 448,684 gzip. The map was 8,027,528 bytes. The indexed source map includes RM-15 and shared UI mock data. Core simulator, test fixtures and simulator labels were absent from executable JS. The route returns History. The Gradle release Hermes bundle was 2,223,088 bytes. A separate byte scan found /history and none of the three GPS Simulator, Capture order reversed or Invalid replay interval markers. Development source text in maps should stay private. No direct expo-dev-client module appeared in the JS map. Native dev-client integration is used by the debug build. No dependency removal justified by this scan.

[Android memory](memory.log) recorded 326,021 KiB PSS and 475,992 KiB RSS once. The second query returned no matching row. Replay ticks every 100 ms and rehearsal uses timers. Profile map redraws and rerenders during playback before optimizing. No frame timing or sustained Android heap trend measured.

## ON-06 · Security and privacy

The merged release manifest targets API 36 with minimum 24. It declares internet, vibration, overlay and legacy storage through API 32. No location permission appeared. Source checks found no direct sensitive logging, network fetch, location provider or persistent location store. The current intake keeps source labels and raw samples. No real location data was accessed. The credential scan found debug signing configuration and theme token identifiers. No production secret was identified by this limited scan.

Review overlay and storage necessity, exported deep-link parameters and backup exclusions before native collection. The release build uses the debug signing configuration. The manifest enables backup. No live package advisory lookup or external transmission was authorized. Dependency risk remains unresolved. The lockfile has 1,097 entries, including 11 deprecated entries across glob, inflight and whatwg-encoding. Deprecation alone does not establish exploitability. Gradle warns about future Gradle 10 incompatibility.

## ON-08 · Skills

The local library contains context-loader, phase-manager, repo-explorer, screen-flow-mapper, test-runner, build-doctor, safe-bug-fixer, ui-validator, handoff-manager and project-visual-tracker. All 38 relative parent-path links resolved. SK-02 references point to context loading. No complete SK-01–09 crosswalk was found. Named workflows were inspected without invoking mutating steps. Readiness by numeric ID remains blocked.

Context Loader and Phase Manager overlap on gate checks. Repo Explorer and Screen Flow Mapper share the lookup guide. UI Validator and the tracker overlap on evidence mapping. Test Runner, Build Doctor and Safe Bug Fixer share failure triage, with distinct execution permissions. Reuse one current gate snapshot, reference exact screen/test rows and keep the tracker read-only during audits. Build Doctor and Test Runner are the largest instructions at 6,538 and 5,968 bytes. Avoid repeatedly loading their full examples. No token telemetry was available.

## Severity and next work

- **High release risk** — Debug signing and enabled backup require decisions before distribution or real tracking. No current data breach observed.
- **Medium** — RM-08 lacks the reference favorite stars and presents different route statistics from Home. Verify whether the 22 versus 11 trip counts reflect distinct definitions. RM-12 shows a summary action where the reference shows save. Confirm intended behavior before changes.
- **Low** — RM-05 uses a vehicle icon instead of a photograph. RM-02 lacks the reference speed ring. RM-15 uses different control grouping and an added heading slider. These are visual deltas, subject to earlier approvals. The development overlay obscures some header controls.
- **Evidence gaps** — Resolve the approval checklist first. Then verify isolated release startup, deep-link redirect, advisory status and sustained memory. Define numeric engine acceptance thresholds before requesting Phase 4 authorization.

[Checkpoint log](progress.md) · [Prior test record](../testing.md) · [Phase 4 plan](phase4-plan.md)

## Follow-up verification · 30 December 2026

The results above describe the earlier audit. Current evidence is in the [execution checkpoint](progress.md) and [readiness matrix](phase4-plan.md).

- B1 PASS · [Release build](release-current.log) showed null signing and produced an unsigned x86_64 APK. The isolated test package used a disposable certificate and verified with APK signatures v2 and v3. Production signing is blocked pending the four inputs in [setup](../../README.md).
- B2 PASS static · AAPT2 checked the final packaged XML via resource IDs after optimization. Backup off, five legacy exclusions, nine each for cloud and device transfer. Android transport tests NOT_RUN. User-controlled backup and deletion are mock confirmations.
- B3 PASS source and package · No native location permission, direct coordinate transmission or sensitive app logging found. No simulator engine or fixtures in the production export. Internet, vibration, overlay and legacy storage through API 32 remain declared. Review least privilege before distribution. The Android dev-client tools button was disabled to remove the RM-17 obstruction.
- B4 FAIL · [Full audit](advisories-host.json) 25 entries, 20 moderate and five high. [Production](advisories-prod.json) three moderate, zero high and critical. Direct entries expo, jest and jest-expo reflect transitive findings. The high chain is parse5 7.3.0 through jsdom and jest-expo. The production chain is minimatch 10.2.6 through @expo/fingerprint and expo. Other findings include glob 13.0.7 and nested minimatch 9.0.9. No confirmed runtime exploitation. The staged compatible update left the affected versions unchanged and introduced unrelated dependency churn. Major downgrades rejected as outside scope. Review compatible upstream fixes before distribution. [parse5](https://github.com/advisories/GHSA-wp8c-jm64-5g84) · [minimatch](https://github.com/advisories/GHSA-g3hv-75wg-m249) · [matching](https://github.com/advisories/GHSA-c859-jr93-m5j4) · [glob](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) · [patterns](https://github.com/advisories/GHSA-qxr8-q827-836c)
- B5 PASS · [Android release checks](../../scripts/verify-android-release.ps1) verified the embedded Hermes bytes against Gradle output. [Production export](export-current.log) and [isolated device tests](../../e2e/results/1798582130273-release.json) confirm the RM-15 redirect. Device verification covers the isolated package. Distribution signing and runtime remain unverified.
- C · [Skill mapping](../../.agents/skills/lookup.md) reviewed all ten workflows. Numeric mapping remains blocked pending the original roster or acceptance of the proposal. The roadmap does not require numeric IDs for GPS.
- F · [Current RM-17 comparison](RM-17-comparison.png) shows the whole header action. Light reference and dark Android capture agree on hierarchy and route alternatives. The route icon, schematic map, filter selection, recommended emphasis and Thai typography differ. [Lesson detail](../screenshots/phase-2h-3/comparison/RM-27-detail.png) shows the row-only reference and provisional viewer. [Decision record](../phase-2-final-resolution.md) remains open.
