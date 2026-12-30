---
name: phase-manager
description: Decide whether a specific RoadMind task may proceed. Check dependencies, approval scope, UI freeze and phase boundaries before implementation or resumption.
---

# RoadMind Phase Manager

Use one primary agent. This decision is read-only. Never advance a phase, change
approval records, refresh dashboards or start work as part of the check.

## Check the request

1. Reuse fresh L0 from [Context Loader](../context-loader/SKILL.md) for this task.
   Otherwise invoke it first. Refresh affected gates after changes or new decisions.
2. Identify the active phase and status separately from the requested task and phase.
   Compare the current progress gate with the latest relevant handoff. Match each
   permission to the action, affected screens and explicit user decision. Check for
   later overrides, deferrals and unresolved dependencies.
3. Apply AGENTS.md, the current UI freeze and the user's limits. Preserve approved
   designs while freeze activation is pending. Keep deferred work visible until
   explicitly revisited. Check only relevant roadmap dependencies or acceptance
   criteria at L1. Use L2 only for a justified unresolved question.
4. Separate functional results, visual approval, navigation authorization, closure
   and permission to start another phase. Tests and implementation establish evidence
   only. Require completion criteria and explicit visual approval before UI closure.
   Stop at every boundary and require separate authorization for the next phase.

## Decide

Return the first applicable decision for the requested action. For mixed requests
stop at the first restricted step and identify any independent permitted work.

- OUT_OF_SCOPE — The request exceeds explicit limits or targets excluded work.
  Identify the allowed boundary. A deferred task stays excluded until reopened.
- UNVERIFIED — Required phase, dependency or approval evidence is missing,
  contradictory or stale. Cite the gap or both conflicting records and retain the
  stricter gate. Verify the disputed fact before acting.
- APPROVAL_REQUIRED — A known gate needs a specific user decision, including
  authorization to remediate a blocker or start a future phase. Name the decision
  and any outstanding prerequisites. A request to check permission grants none.
- BLOCKED — A verified unresolved prerequisite prevents the action. Identify
  the dependency and the next authorized check. Do not fix it without permission.
- ALLOWED — The action fits the verified scope and all applicable gates are met.
  Limit work to that action. Unrelated blockers remain tracked.

## Return

Give one decision, concise evidence and one next permitted action. For a status
request without a task, assess only the read-only check and await a task.

    decision:
    phase_and_status:
    task:
    evidence: (authoritative paths and relevant decisions)
    blockers_and_deferrals:
    approval_and_freeze:
    next_allowed_action:
