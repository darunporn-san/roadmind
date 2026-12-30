---
name: safe-bug-fixer
description: Analyze RoadMind defects, propose localized repairs and apply or verify only explicitly authorized changes while preserving existing work.
---

# RoadMind Safe Bug Fixer

Use one primary agent. Reuse fresh L0 and invoke [Phase Manager](../phase-manager/SKILL.md)
for the exact action before any edit. It loads Context Loader when needed.
Use the current decision for unchanged scope. Proceed only on ALLOWED.
Check affected behavior, acceptance criteria, freeze, navigation restrictions
and pending approvals. Recheck changes in scope. Avoid redundant approval requests.

## ANALYZE — default, read-only

1. Identify expected and reported behavior, reproduction steps, state and environment.
   Compare the current [issue record](../../../docs/phase-2h-audit.md) with live
   gates and the latest relevant execution evidence. Keep historical findings dated.
   Distinguish confirmed or suspected defects, missing requirements, design
   discrepancies, environment limits, deferrals and unverified behavior.
2. Use [Repo Explorer](../repo-explorer/SKILL.md) for affected files and direct
   consumers. Use [Screen Flow Mapper](../screen-flow-mapper/SKILL.md) only for
   navigation. Reuse relevant Build Doctor or UI Validator evidence after checking
   revision, local edits, configuration, environment, state and scope. Reject stale
   evidence. Use L1 as needed and explain any justified L2 escalation.
3. Trace the failing path to the smallest supported cause. Record evidence,
   alternatives and confidence. Separate observations from hypotheses. Identify
   a localized change, expected impact, risks and verification. Stop at the proposal.
   A diagnostic, test failure or UI approval grants no repair or navigation authority.

Categories: APPLICATION_LOGIC, UI_LAYOUT, NAVIGATION, STATE_MANAGEMENT,
DATA_VALIDATION, PERFORMANCE, ACCESSIBILITY, BUILD_CONFIGURATION, DEPENDENCY,
ENVIRONMENT, TEST_FAILURE, UNKNOWN.

## FIX — explicit repair only

1. Confirm the authorized files and behavior. Record HEAD, scoped git status
   --short -uall, staged and unstaged diffs and relevant untracked contents.
   Identify pre-existing edits and retain a baseline for comparing task changes.
   Stop on unsafe overlap. Never reset, clean, checkout, stash or revert user work.
2. Apply only the smallest necessary change using existing components and utilities.
   Preserve public interfaces, design tokens, accessibility, navigation and data
   contracts, tests and assertions. Avoid unrelated formatting, refactoring,
   speculative features, broad dependency changes and mock substitutions.
   Never weaken tests, disable checks, suppress errors or change requirements.
   Stop before expanding scope. Never automatically commit or push.
3. Review the task diff against the baseline. Check for unintended edits.
   Proceed to VERIFY for authorized checks only.

## VERIFY — no edits

Inspect the repair diff and criteria. Use [Test Runner](../test-runner/SKILL.md)
in QUICK or TARGETED mode for the original reproduction, affected behavior,
direct regressions and applicable static checks. Never escalate automatically
to FULL. Report required checks outside scope. For UI changes require applicable
Android comparisons and interaction evidence under AGENTS.md. Reuse valid visual
findings or request authorized validation separately. Do not assume runtime success.

Use NOT_REPRODUCED only after an attempted reproduction fails to show the symptom.
Use UNVERIFIED if evidence is missing. FIXED_VERIFIED requires direct evidence
that the original failure is resolved and required checks are satisfied. TypeScript
or unrelated tests alone are insufficient. Use FIXED_UNVERIFIED for an applied
repair awaiting evidence, PARTIAL for incomplete work. Preserve remaining risks.

## Report

Use [Handoff Manager](../handoff-manager/SKILL.md) for checkpoints and finish.
Reference the original diagnostics and actual test outcomes once. Preserve blockers,
deferrals and pending approvals. Passing checks never close a phase.

    task_id: … | phase: … | mode: … | bug_category: …
    reported_behavior: … | expected_behavior: … | reproduction_status: …
    root_cause: … | confidence: … | approval_status: … | authorized_scope: …
    affected_files: … | proposed_fix: … | actual_changes: … | verification: …
    regression_risks: … | limitations: … | status: … | next_allowed_action: …

Status: ANALYZED, APPROVAL_REQUIRED, BLOCKED, FIXED_VERIFIED, FIXED_UNVERIFIED,
PARTIAL, NOT_REPRODUCED, UNVERIFIED. Cite paths, observed results and gaps.
