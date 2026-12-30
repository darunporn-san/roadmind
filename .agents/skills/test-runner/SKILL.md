---
name: test-runner
description: Select and run the smallest authorized RoadMind verification scope, reuse current evidence and report compact test results and failures.
---

# RoadMind Test Runner

Use one primary agent. Reuse fresh L0 and the decision for the exact command
scope from [Phase Manager](../phase-manager/SKILL.md). Otherwise start with
Context Loader through Phase Manager. Execute only on ALLOWED. Recheck scope
before expanding. Preserve AGENTS.md requirements, phase gates and user limits.
Report blocked or unrun checks explicitly. Verification never grants approval.

## Select the scope

1. Read relevant acceptance criteria and [test plan](../../../docs/testing.md)
   sections. Check [package scripts and Jest configuration](../../../package.json)
   and applicable local configuration. Use existing commands only.
2. Compare task paths with the verified base using git diff --name-status -M
   and scoped git status --short -uall. Include committed changes since the base,
   staged, unstaged, new, deleted and renamed paths. Check old and new names.
   If the base is unknown, establish scope from the request and live files.
3. Reuse [Repo Explorer](../repo-explorer/SKILL.md) and the [lookup guide](../lookup.md)
   for targeted imports, callers, shared consumers, mocks, fixtures and assertions.
   Use [Screen Flow Mapper](../screen-flow-mapper/SKILL.md) only for navigation.
   Check directly affected dependencies and regressions, including config effects.
   Use L1 as needed and L2 only with SK-02 justification. Avoid broad scans,
   generated builds, caches, binaries, unrelated assets and node_modules searches.

## Modes

- QUICK (default) — Isolated change. Select the smallest supported set of direct
  tests and affected consumers. Include necessary lightweight static checks.
  Never run the full suite in QUICK. For documentation alone check relevant links
  or structure and report application tests as not run.
- TARGETED — Feature or module. Select relevant unit, integration and regression
  paths using existing mappings. Report gaps in coverage and execution evidence.
- FULL — Only for justified shared architecture, cross-module impact, phase
  closure, release verification or explicit request. Confirm authorization first.
  A targeted failure never triggers FULL.

## Reuse before execution

Require prior execution evidence with command, outcome, scope and input baseline.
Compare relevant source and test contents, fixtures, config, scripts, dependencies,
lockfile, runtime, platform, relevant environment changes and acceptance criteria.
Use revision plus scoped diffs and fingerprints for local inputs, including untracked
files. Never rely on timestamps or HEAD alone. Record compatibility without secret
values. Invalidate changed inputs and affected results. If validity is uncertain,
mark UNVERIFIED. Reuse only compatible evidence covering the required scope when
fresh execution is optional. Label REUSED with original evidence and revision.
Run required fresh checks when authorized. Keep evidence in the existing handoff.

## Execute and capture

Verify the local runner supports the flags and each selected path exists before
execution. From the repository root use the existing Jest script, for example
`npm.cmd test -- --runInBand --runTestsByPath tests/unit/rehearsal.test.ts`.
Supply only selected exact paths. Never pass an empty selection or allow silent
fallback to the full suite. If targeting is unsupported, report the limitation
and stop before widening scope. Use `npm.cmd run typecheck` for required static
checks and `npm.cmd test -- --runInBand` only for authorized FULL. If required
checks exceed scope, list them under not_run and report the remaining gate.

Capture each command, exit code, actual test counts, duration and evidence
reference. Keep successful output to the summary. Preserve relevant failure
details with secrets redacted. Use UNKNOWN for missing metrics. Distinguish
runner-reported skips from unexecuted checks. Never count suites as tests.
Separate static checks, fixtures and dry runs from runtime evidence.

## Classify and report

- PASS — Required scope covered by execution or valid reuse, with successful
  exits, positive test counts for test runs and no unresolved failures or gaps.
- FAIL — Observed assertion or check failure. Preserve test name, file and line,
  message, expected versus actual and minimal relevant stack. Classify application,
  test, configuration or environment failure from evidence. Flag possible flakiness
  only with supporting observations. Use UNKNOWN when cause is unclear.
- BLOCKED — Permission, environment, missing dependency or unsupported command
  prevents required execution. NOT_RUN — No execution attempted or required.
- PARTIAL — Verified subset with remaining checks or coverage gaps.
- UNVERIFIED — Missing, stale or inconclusive evidence. Zero discovered tests
  never pass, even with exit code zero. Report the discovery gap explicitly.

Do not repair code or tests, remove assertions, disable checks, suppress errors,
retry automatically, invoke Build Doctor or Safe Bug Fixer, or expand scope.
Recommend only the next permitted diagnostic step. Require authorization for more.

Use the [Handoff Manager](../handoff-manager/SKILL.md) Functional entry for
CHECKPOINT and FINISH. Keep blockers and next actions visible. Use one compact
record per distinct result source and scope, with a combined status if needed.

    task_id: … | phase: … | test_mode: … | scope: … | affected_files: …
    commands: … | exit_codes: … | passed: … | failed: … | skipped: …
    not_run: … | duration: … | result_source: … | failure_summary: …
    evidence: … | limitations: … | verification_status: … | next_allowed_action: …

Result sources: EXECUTED, REUSED, STATIC_INSPECTION, FIXTURE, DRY_RUN.
Reference the actual command summary or prior record and input baseline.
