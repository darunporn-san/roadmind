# RoadMind lookup guide

Navigation aid for the two exploration skills. Checked at HEAD 66a151e with
local changes. Use the linked sources for current facts. This guide stores no
phase decisions or screen inventory.

| Need | Start here |
|---|---|
| Entry and navigation | [package.json](../../package.json) main → expo-router/entry. [Root stack](../../src/app/_layout.tsx), [tabs](../../src/app/(tabs)/_layout.tsx), routes in src/app. |
| Screen ID, name, entry, design | [Registry](../../docs/design/screen-registry.md) by exact ID or name. Read the matching screen and feature rows plus relevant exceptions. |
| Screen to file and links | [Tracker mapping](project-visual-tracker/update.cjs) routes, selectors, extras, screens, links and flows. Use existing project-state.json keys if available and current. Otherwise read the relevant mapping code without running the updater. |
| Shared views | src/shared/components and feature folders under src/shared, including planning, preparation, history and intelligence. Follow route exports. [Tokens](../../src/shared/theme/tokens.ts). |
| Services and utilities | Follow imports from the feature. [Architecture](../../docs/architecture.md) describes intended boundaries. Verify directory existence before searching planned modules. |
| Screen to test | Search tests/unit/navigation.test.tsx for route or action label, then matching feature tests under tests/unit. Check assertions. Use [testing](../../docs/testing.md) for recorded outcomes. |
| Evidence and gaps | [Current captures](../../docs/screenshots/phase-2h-3/index.md), [audit](../../docs/phase-2h-audit.md) and current L0. Use [docs index](../../docs/README.md) for other task references. |

## Targeted lookup

Use `rg -n -F 'RM-17' docs/design/screen-registry.md` or substitute the name.
The tracker uses zero-based route positions for RM-01 through RM-25. The first
five are tabs. Check the shared preparation route and selector for later screens
and named children. Confirm each candidate in source. Example lookup chain:
RM-01 → src/app/(tabs)/index.tsx → HomePreview in
src/shared/components/DesignPreview.tsx → tests/unit/navigation.test.tsx
by the button label or destination. This is a search example, not a coverage claim.

## Refresh only affected entries

Record HEAD and path-scoped git status, including untracked files. Compare relevant
paths against the recorded revision and inspect local edits. For tracker data check
lastVerifiedRevision and hashes for the inputs used. A matching HEAD alone is
insufficient. If evidence differs, inspect only affected routes, layouts, handlers,
tests and registry rows. Mark stale results unverified until checked. Update only
changed lookup pointers when authorized. Leave canonical records to their owners.

## Skill registry · 30 December 2026

Reviewed instruction headings, scope and gate rules against [ON-08](../../docs/overnight-audit/report.md#on-08--skills). Git history and local documents yielded no original numbered roster. SK-02 is supported by the context escalation references in build-doctor, repo-explorer, screen-flow-mapper, test-runner and handoff-manager. Other numbers below are proposals requiring approval. Verification covers instruction review, with execution indicated where applicable.

| ID | Skill and file | Responsibility and evidence | Status and gap |
|---|---|---|---|
| SK-01 | [phase-manager](phase-manager/SKILL.md) | Check dependencies and authorization, applied to the current gate | Proposed, confirm ID |
| SK-02 | [context-loader](context-loader/SKILL.md) | L0–L2 context recovery, applied to progress and handoff | Corroborated, original roster missing |
| SK-03 | [repo-explorer](repo-explorer/SKILL.md) | Targeted file and symbol lookup, checked shared lookup chain | Proposed, confirm ID |
| SK-04 | [screen-flow-mapper](screen-flow-mapper/SKILL.md) | Trace routes and parameterized views, checked RM-17 and RM-08 handlers | Proposed, confirm ID |
| SK-05 | [test-runner](test-runner/SKILL.md) | Scope and classify tests, applied to location suite | Proposed, confirm ID |
| SK-06 | [build-doctor](build-doctor/SKILL.md) | Diagnose Windows and Gradle environment, checked R: and cached build | Proposed, confirm ID |
| SK-07 | [safe-bug-fixer](safe-bug-fixer/SKILL.md) | Explicit repair scope and regression checks, reviewed FIX and VERIFY rules | Proposed, confirm ID |
| SK-08 | [ui-validator](ui-validator/SKILL.md) | Match individual references and review capture freshness, checked lesson exception | Proposed, confirm ID |
| SK-09 | [handoff-manager](handoff-manager/SKILL.md) | Record evidence and resume gate, applied to audit checkpoint | Proposed, confirm ID |
| Unassigned | [project-visual-tracker](project-visual-tracker/SKILL.md) | Dashboard projection and validation, checked read-only mode | Named extension, numeric scope unknown |

Gate checks overlap between context and phase management. Route exploration shares this lookup. Test, build and repair workflows share triage. Visual validation supplies evidence for the tracker. No duplicate workflow established. Numeric verification remains blocked pending the roster or ratification.
