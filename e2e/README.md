# RoadMind Android E2E


## Suites

`npm.cmd run e2e:smoke` checks launch and tabs. `npm.cmd run e2e:suite -- regression` runs the remaining debug cases. `npm.cmd run e2e` combines both. Use `npm.cmd run e2e:suite -- selected route-hub gps-simulator` to retry individual checks together. `npm.cmd run e2e:suite -- release` targets the isolated production package. Run one suite at a time on each AVD. The runner uses a per-process XML dump in /data/local/tmp because API 37 returned no XML on /dev/tty. It retries transient null roots, rejects invisible zero-size nodes and scrolls within the current list. The Expo Android tools button is disabled in app.json for unobstructed header access.
Local Node and Android UI Automator via ADB. The project has Jest integration tests and manual Android evidence, with no installed Maestro, Detox or Appium. Maestro download DNS failed. The runner uses the native accessibility tree, so Expo Router and RN need no instrumentation. Native debug requires Metro. Use a dedicated emulator with synthetic fixtures only. The runner force-stops RoadMind before each test and on exit, resetting in-memory state. It keeps app storage intact. No coordinates are stored. ADB taps derive from current node bounds.

## Windows setup

Use Node 22.13+, JDK 17, Android SDK platform and build tools 37, platform-tools, emulator, API 37 x86_64 and the generated android directory. Use existing node_modules and Gradle cache. Set ANDROID_HOME to the SDK root and ANDROID_SERIAL to the dedicated emulator serial. ADB can override the executable path. Confirm the selected AVD before running. Keep R: available for the build. Start the AVD in Android Studio or with the emulator command below in another terminal. Wait for boot completion and unlock.

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SERIAL = "emulator-5554"
$adb = "$env:ANDROID_HOME\platform-tools\adb.exe"
& "$env:ANDROID_HOME\emulator\emulator.exe" -avd RoadMind_API_37 -no-snapshot-load
& $adb devices
& $adb -s $env:ANDROID_SERIAL emu avd name
& $adb -s $env:ANDROID_SERIAL shell getprop sys.boot_completed
pwsh -NoProfile -File scripts/build-android-debug.ps1 -Offline
& $adb -s $env:ANDROID_SERIAL install -r -t android/app/build/intermediates/apk/debug/app-debug.apk
$env:EXPO_OFFLINE = "1"
node node_modules/expo/bin/cli start --dev-client --localhost --port 8107
```

Use the same environment in a second terminal. Set E2E_PORT for a different Metro port. The runner sets ADB reverse and opens the Expo development-client URL. Complete any first-launch developer prompts on the test AVD. Check the accessibility tree with `node e2e/device.cjs`. If it times out inspect Android window focus, boot status and the Metro terminal. Cold boot without wiping the AVD if necessary.

```powershell
npm.cmd run e2e:smoke
npm.cmd run e2e
npm.cmd run e2e:suite -- trip-replay
npm.cmd run e2e:suite -- release
npm.cmd run e2e:report
npm.cmd run typecheck
npm.cmd test -- --runInBand
node node_modules/expo/bin/cli export --platform android --no-bytecode --source-maps --output-dir e2e/results/export
node e2e/release.cjs
```

Each run creates a timestamped JSON report updated after each case. Logs and PNG evidence use the same prefix. Reports include distinct observed screens and elapsed seconds including cleanup. A blocked startup marks dependent cases blocked. The report command prints each run independently. Keep original results and retry a failing case at most twice. Compare the first failing step, screenshot and log. A timeout with no usable tree is an environment blocker. A visible error or missing assertion requires investigation before assigning an app defect. Keep local evidence private.

The release suite targets only the separately signed `com.roadmind.app.isolated` package. It uses the native activity without Metro. Build with `scripts/build-android-debug.ps1 -Offline -IsolatedTest` and check the APK with `scripts/verify-android-release.ps1 -Apk <path>`. Verify the isolated package ID and test signature before installing without replacement. The normal debug package and its data stay separate. The application scheme is shared, so the runner uses explicit package targeting. For CI, use a dedicated synthetic AVD, set ANDROID_SERIAL and archive the ignored results directory privately. A nonzero return signals failed or blocked cases.

## Extension

Use the registry and roadmap to select an implemented requirement. Add a named flow in flows.cjs using shared fragments and an independent cold launch. Prefix smoke cases with smoke-. Use exact labels or accessible group labels with a comma separator, assert the destination after each action and identify screens on see steps. Keep fixture IDs deterministic. For long lists add bounded accessibility scrolling with a verified destination. Verify the tree on Android before treating selectors as stable. Add coverage and observed results to the report. Reserve real GPS, device recovery and permissions for their authorized phases.

## Testability backlog

Request stable IDs for screen roots, tab destinations, route and trip rows keyed by fixture ID, simulator state and controls, lesson cards, icon-only playback, selected filters, theme radios and disabled actions. Distinguish duplicated Thai headings from actionable controls. Expose selected and disabled accessibility states and explicit empty/error indicators. Add a test-only empty history fixture when supported. Confirm a local Metro startup contract and device readiness before CI. These are proposed changes only.

