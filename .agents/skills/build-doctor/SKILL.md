---
name: build-doctor
description: Diagnose RoadMind build, dependency, configuration and Windows development environment failures from bounded evidence. Recommend the smallest authorized next step.
---

# RoadMind Build Doctor

Use one primary agent. Reuse fresh L0 and the exact action decision from
[Phase Manager](../phase-manager/SKILL.md), which starts Context Loader if needed.
Check ALLOWED before any command. Preserve phase, freeze and approval boundaries.
Diagnosis grants no repair permission. Stop at the first restricted action.

## Modes

- QUICK (default) — Read the supplied error, command, shell, working directory
  and relevant configuration. Find the earliest causal failure and check known
  issues below. Recommend one next step. Do not run a build.
- TARGETED — If unresolved, name the missing fact. Inspect only the affected
  versions, settings and stage with authorized lightweight read-only checks.
  Compare observed values with current project requirements.
- DEEP — Explain why conflicting requirements, native compilation, repeated
  failures, cross-module configuration or complex incompatibility need more
  evidence. Apply SK-02 L2 criteria. Follow only implicated dependencies.
  Stop before expensive or state-changing work and identify required approval.

## Read the failure

Identify the failing command, exit if known, stage and first meaningful error.
Follow the causal chain through nested causes and failed tasks. Separate primary
failure, secondary symptoms, non-blocking warnings and unrelated lines. A final
stack frame may only report propagation. Keep the signature, affected file and
line, minimal surrounding context and log reference. Deduplicate repeated traces.
For truncation identify the missing section and request that excerpt. Never
invent output or infer success from a partial log. Redact secrets and private paths.

Classify the primary failure using evidence. Use UNKNOWN if unsupported.

    ENVIRONMENT | DEPENDENCY | CONFIGURATION | TYPESCRIPT | BUNDLER
    NATIVE_COMPILATION | GRADLE | SDK | ABI | EMULATOR | PERMISSION
    NETWORK | CACHE | APPLICATION_CODE | UNKNOWN

State the suspected cause and credible alternatives. Use CONFIRMED only for
direct causal evidence, LIKELY for converging evidence, POSSIBLE for a plausible
match and UNVERIFIED for missing or conflicting evidence. Separate confidence
from recovery status. Recommend the smallest check that distinguishes causes.

## Targeted checks

Use [Repo Explorer](../repo-explorer/SKILL.md) for unknown paths. Use Screen Flow
Mapper only for a relevant launch route. Inspect only the matching stage below.
Verify actual values. Treat historical versions and locations as examples.

- Resolution — Compare package.json scripts, engines, .nvmrc, package manager
  settings, lockfile and installed package metadata. Check relevant peer ranges.
  Use node --version or npm.cmd --version only if needed. Never dump npm config.
- TypeScript and bundling — Check the first diagnostic, tsconfig paths, import
  casing, Metro/Babel config if present and package resolution. For port conflicts
  inspect only the reported listener with Get-NetTCPConnection and its PID.
- Expo and React Native — Compare SDK, React Native, native module and dev-client
  versions. Check app.json or active app config, plugins, autolinking and generated
  project presence. Inspect Android or iOS settings only for the failing target.
- Android — Compare java -version and resolved executable with JAVA_HOME, wrapper
  distribution, Gradle and AGP requirements. Check ANDROID_HOME, local SDK path,
  requested platform, build tools, NDK and CMake versions against installed folders.
  Compare ABI arguments, target architecture, Ninja paths and native task output.
  For packaging check the reported APK path. For install or connectivity check
  the target and authorized adb devices status without exposing serial numbers.
- Windows — Check PowerShell versus CMD quoting, resolved paths, path length,
  TEMP/TMP form, locks, access errors and cache location. Distinguish missing
  artifacts from denied access, network failure and corruption.

## Known issues and freshness

Use the [Windows guide](../../../docs/setup-windows.md) section 5 issue numbers
and [native recovery](../../../docs/testing.md) with the [build script](../../../scripts/build-android-debug.ps1)
and [init script](../../../scripts/android-debug.init.gradle). Search by signature
before reading more. Match command, shell, stage, versions, ABI, paths and cache
state. Check scoped revisions, local changes and relevant environment differences.
Reuse only matching evidence. Mark stale or incompatible cases UNVERIFIED.
Never apply a historical fix automatically. Retain the issue reference, signature,
environment, cause, procedure, applicability and verification limits.

- WIN-1, WIN-3 — Setup issues 1 and 3 cover Java loopback and Worklets.
- ABI-1 — Expo Constants libraryVariants on String. Check the dotted Gradle
  property and PowerShell argument splitting against the recorded probe.
- CACHE-1 — Missing offline debug dependencies. Check the actual Gradle home.
- WIN-2 — Ninja path failure. Use the later native recovery for the verified
  staging procedure. The earlier setup guide predates that result.

## Boundaries and report

Never automatically install or update packages, change lockfiles, configuration,
SDK, JDK or environment, clear caches, delete files, map drives, regenerate
projects, run prebuild or builds, install APKs, control emulators or kill processes.
Do not invoke Safe Bug Fixer. Describe the smallest proposed change, affected
settings, expected impact, approval and verification. Use Test Runner only for
separately authorized checks. Use [Handoff Manager](../handoff-manager/SKILL.md)
Functional entry for checkpoints and finish. Preserve blockers and next action.

    task_id: … | phase: … | diagnostic_mode: … | failing_command: …
    build_stage: … | environment: … | failure_category: … | error_signature: …
    root_cause: … | confidence: … | alternatives: … | evidence: …
    known_issue_reference: … | recommended_action: … | approval_required: …
    verification_status: … | limitations: … | next_allowed_action: …

Use DIAGNOSED, PARTIAL, BLOCKED or UNVERIFIED as supported. RESOLVED_VERIFIED
requires actual evidence that the affected stage succeeded under applicable
conditions. An unrelated command, Expo Go preview or smoke test alone is insufficient.
