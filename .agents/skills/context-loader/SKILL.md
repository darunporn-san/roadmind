---
name: context-loader
description: Load RoadMind task context at session start or task change. Check current phase, handoff, blockers, approvals and UI freeze before choosing the next permitted action.
---

# RoadMind Context Loader

Use one primary agent. Start at L0 for every task. Stop when the next action is clear.
Keep this workflow read-only. Use live project records as the authority.

## L0 — Minimal context

1. Identify the current request and explicit permissions. Read applicable AGENTS.md
   instructions at the root and along known task paths. Check nested rules as paths become known.
2. Read the current status and gate in docs/progress.md, then the latest relevant
   handoff in docs/handoff.md. Start with the opening blocks and stop before earlier
   phases. Use targeted searches for current blockers, approvals and next actions.
3. Identify the latest verified handoff by phase and recorded evidence. Distinguish
   reported results from checks performed now. Use the current freeze status in the
   gate records. Check the linked freeze heading only if clarification is needed.
4. Apply the gate rules below. With no task, report status and await a request.
   With a blocked task, report the missing decision and stop before implementation.

## Gate rules

- Require explicit approval for the specific action. Implementation, passing tests,
  screenshots and visual approval alone never authorize phase closure or progression.
- Preserve separate approvals for remediation, redesign, phase closure and starting
  the next phase. Apply AGENTS.md restrictions and the user's narrower task scope.
- Keep active blockers visible. Allow independent work only within authorized scope.
  Apply the design lock as instructed and preserve approved views even while freeze
  activation is pending.
- For missing evidence use UNKNOWN. For unconfirmed claims use UNVERIFIED.
  If records disagree, cite both, retain the stricter gate and verify only the
  disputed point. If unresolved, request clarification before dependent work.

## L1 — Task context

Load only what the permitted task needs. Use docs/README.md to locate references,
then inspect headings and relevant sections. Follow exact paths or search by screen
ID, symbol or test name within the relevant directory. Read only applicable phase
requirements, acceptance criteria, source, tests and design references.
For UI work use the screen registry to select the approved reference for each affected
view. Follow the project verification rules. Return to L0 if the scope changes.

## L2 — Deep context

Escalate only for architecture changes, complex debugging, conflicting records,
cross-module dependencies or security or safety concerns. State the specific question
and why narrower evidence is insufficient. Follow only the necessary dependencies.
Stop when resolved or blocked. Additional documents alone never justify escalation.

## Reuse and limits

- Always refresh live gate, approval, freeze and blocker evidence before reuse.
- For other findings compare relevant revisions with the verified baseline. Use
  path-scoped git status --short and git diff HEAD -- for tracked changes. Check
  untracked files directly. A clean tree alone does not prove the baseline matches.
  Without a reliable baseline, reread the relevant sections. Check changed sections
  and affected dependencies before reusing findings.
- Prefer canonical summaries. Avoid duplicate snapshots, repeated scans, large output,
  unrelated skills and subagents. Exclude node_modules, generated builds, caches,
  binaries and unrelated assets. Bound searches to specific files or directories.
- For project tracking use the existing project-visual-tracker when requested.
  Context loading requires no dashboard refresh, dependency installation or writes.

## Output

Return the following fields in under 300 words for routine tasks. Cite authoritative
paths and headings. Include the latest verified handoff and evidence level in
relevant_files. Report the highest level used and the reason for escalation.

    phase:
    phase_status:
    task:
    approval_status:
    ui_freeze:
    blockers:
    allowed_scope:
    prohibited_scope:
    relevant_files:
    context_level:
    next_allowed_action:
