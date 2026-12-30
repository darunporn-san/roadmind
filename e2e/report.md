# RoadMind Android E2E · 2026-12-30

[Setup and extension](README.md) · [Coverage matrix](coverage.md) · [Flows](flows.cjs) · [Runner](run.cjs)

**Result** — All 25 cases in the expanded suite were blocked before a RoadMind screen could be verified. The Android window service was unstable. The 32 targeted views are planned coverage. Zero views were confirmed. The 15-case run and three smoke runs overlap the final suite. Count each unique case once.

| Run | Total | Passed | Failed | Blocked | Skipped | Screens | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Smoke 1](results/1798565075326-smoke.json) | 2 | 0 | 0 | 2 | 0 | 0 | 175.541 |
| [Smoke 2](results/1798565251053-smoke.json) | 2 | 0 | 0 | 2 | 0 | 0 | 0.699 |
| [Smoke 3](results/1798565251952-smoke.json) | 2 | 0 | 0 | 2 | 0 | 0 | 0.781 |
| [Initial regression](results/1798565444426-all.json) | 15 | 0 | 0 | 15 | 0 | 0 | 89.824 |
| [Expanded regression](results/1798565651450-all.json) | 25 | 0 | 0 | 25 | 0 | 0 | 15.395 |

Total runner time 282.240 seconds including cleanup, excluding build, boot, Metro and separate checks. JSON checkpoints and per-case logs are local under results/. The last run exercised the shared Android preflight. Dependent cases were blocked without attempting their UI steps.

## Android evidence

Windows, Node 26.15.1, JDK 17, Gradle 9.4.1, Expo 58, React Native 0.88.2. The first sandbox attempt denied R: mapping and ADB daemon startup. Local execution permissions enabled the [offline debug build](results/build.log) in 66 seconds. ADB installed the x86_64 test APK with -r -t on RoadMind_API_37, emulator-5554. The initial VIEW intent returned Status ok for com.roadmind.app/.MainActivity in 10,234 ms. Metro on loopback port 8107 reported running.

The first two accessibility probes timed out. A file-based dump returned a null root. [Startup](results/start.png) was black. Smoke 1 timed out in the launch command. [First log](results/1798565075326-smoke-smoke-startup.log) · [First capture](results/1798565075326-smoke-smoke-startup.png) · [Tab attempt splash](results/1798565075326-smoke-smoke-tabs.png). ADB reboot recovery overlapped smoke 2 and 3, which saw a missing and then offline device. These runs cannot establish stability.

After boot, the initial regression launch timed out and Android reported DEAD_OBJECT for the window service. The [expanded preflight](results/1798565651450-all-smoke-startup.log) recorded mCurrentFocus=null. [Capture](results/1798565651450-all-smoke-startup.png). ADB screenshot capture also timed out during the initial regression. No Light, Dark or System views could be compared. No UI changes or visual approvals were made.

## Independent checks

- TypeScript passed. [Jest first run](results/jest.log) had 57 passes and a 20-second navigation timeout in 161.966 seconds. [One retry](results/jest-retry.log) passed all 58 tests across 8 suites in 20.808 seconds. This is a transient timeout, with resource contention possible. No test timeout or assertion was relaxed.
- [Android production export](results/export.log) passed. The first inspection assumed a flat source map and failed. The corrected [static check](release.cjs) inspected 1,255 indexed source entries. [Evidence](results/release-check.log) shows RM-15 retained with a Redirect to /history, no core/location or tests/fixtures modules, and zero occurrences of the three simulator UI strings. Static evidence only. No signed build, release install or runtime redirect test. The existing debug workflow and unavailable emulator window limited release verification.
- Automatic review rejected a proposed generic prefix match because it could weaken assertions. The runner retained exact labels and comma-delimited accessible groups. No broader matching is needed for the current work.

## Defects and next actions

No application defect was confirmed. The splash timeout remains unassigned until a healthy emulator reproduces it. Environment issue E1 covers the null window, interrupted boot and ADB timeouts. Test issue T1 covers smoke retries during reboot. Wait for a focused launcher, stable boot and successful UI Automator dump before the next independent run. Test issue T2 covers unverified accessibility labels, grouped text, off-screen controls and keyboard handling. Validate these on the next responsive AVD. The setup guide lists proposed IDs and fixture needs. Empty history and durable preferences lack a current UI contract.

Cold boot the dedicated AVD without loading its snapshot, confirm a usable window, then run three smoke passes and the full suite. If the Android service still dies, use a fresh API 37 AVD. Check release behavior separately on an authorized local release build. Phase 2 remains open, freeze inactive and Phase 4 gated.

## Follow-up on RoadMind_API_37

Cold boot with software rendering and no snapshot restored the emulator after System UI ANRs. The original /dev/tty dump returned no XML. A per-run file and polling recovered intermittent null roots. Debug startup passed on Metro 8107. The isolated release used its own package and a disposable signing key. No app data wipe or permission prompts observed.

| Run | Result |
|---|---|
| [Release](results/1798582130273-release.json) | 2/2 PASS after two blocked attempts. Startup, all tabs and [RM-15 → History](results/1798582130273-release-release-redirect-history.png) |
| [Debug smoke](results/1798582197100-smoke.json) | 2/2 PASS |
| [First regression](results/1798582327990-all.json) | 4 PASS, 2 FAIL. Stopped for corrected APK. RM-17 overlay and RM-15 clipped bounds |
| [Corrected debug](results/1798582663978-selected.json) | 2/2 PASS. Hub and Back, simulator start/pause/resume/stop/reset |
| [Remaining cases](results/1798582761198-selected.json) | 18 PASS, 3 FAIL. RM-09 and RM-14 included a simulation suffix. RM-31 uses the zone list and P1 entrance action. |
| [Final retries](results/1798583498042-selected.json) | 4 PASS. Exact labels for RM-09 and RM-14, parking zone and entrance, verified System selection. |

The earlier selected preview, lesson and interruption cases passed before the debug overlay change. This suite uses a synthetic preview and in-memory controls. Provider validation is separate in Jest. Distinct flows count once across runs. A failing assertion is retained even when the rerun succeeds.

**Final coverage** · 28/28 distinct debug flows and 2/2 release flows passed across the listed runs. Reconciled the latest result per named flow against flows.cjs. All 33 targeted views were asserted. Six of the 39 views remain outside automated coverage. This is a combined result across runs, including the pre-fix debug build. The earlier failures were rerun individually. No blocked flow remained.

**Visual evidence** · [RM-17](../docs/overnight-audit/RM-17-comparison.png) shows the unobstructed header. [RM-24](../docs/overnight-audit/RM-24-comparison.png) shows the reference and three modes. The first System capture showed Dark still selected. The corrected assertion confirmed System selected on the dark AVD. Informational display rows and glass percentages differ from the reference. These are review inputs.
