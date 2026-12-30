---
name: handoff-manager
description: Start, checkpoint or finish a RoadMind task using verified context, scoped Git changes and a compact resume instruction.
---

# RoadMind Handoff Manager

Use one primary agent. Select START, CHECKPOINT or FINISH. Reuse the current
task's verified context and decision. Never infer authorization from a handoff.

## START

1. Invoke [Context Loader](../context-loader/SKILL.md) at L0 unless fresh L0
   already covers this task. Use its latest relevant handoff and current gate.
2. Compare the previous checkpoint with live phase, task and approval evidence.
   Check the recorded base against git rev-parse HEAD. Use git status --short
   -- followed by relevant paths, then inspect changed sections against the
   recorded revision. Check staged, unstaged and untracked work. A matching HEAD
   does not establish an unchanged working tree.
3. Identify changes since the handoff. Separate pre-existing edits from task work.
   Preserve both. If the baseline is unknown, verify the relevant files directly
   and mark uncertain attribution UNVERIFIED. Never replay a completed step blindly.
4. Use [Phase Manager](../phase-manager/SKILL.md) for the exact next action unless
   its decision is still current. Resume only on ALLOWED. Otherwise report the
   gate and next permitted action. Escalate context only under SK-02 rules.

## CHECKPOINT

Record a compact update at meaningful milestones, before expensive operations
when practical, on request and before pausing. Do this proactively.
Capture completed and partial work, exact file paths, commands and actual outcomes,
open issues, pending permissions and the precise next step. Verify changed paths
against the starting state. Preserve failed attempts and later recovery separately.

## FINISH

Reconcile the final task scope with the working tree and observed results.
Identify remaining work and blockers even when the requested task is complete.
Separate verified facts from assumptions. List passed, failed and unrun checks
with evidence levels. Distinguish current checks from historical results.
Give a short resume instruction starting with the next authorized step or gate.

## Record format and storage

Use the canonical docs/handoff.md opening format. Keep task state distinct from
phase status. Use UNKNOWN for missing values and UNVERIFIED for uncertain claims.
Include only relevant changes and references. Omit secrets, transcripts and
copied requirements or designs.

    **Phase and status · task ID and task status**
    - Implementation — completed, in progress, modified files, base revision and scoped working tree status.
    - Functional — commands and actual results, passed, failed and unrun checks, assumptions.
    - Visual — evidence and review status or applicability.
    - Approval — blockers, deferrals, pending decisions and authoritative references.
    - Resume — exact next allowed action and concise restart instruction.

Publish the record in the session by default. Use the existing canonical handoff
only when documentation writes are in scope. Add a dated task entry under the
matching phase, preserving the opening gate, history and approval text. If no
matching section exists, return the record in the session. Never write a second
status file or grant approval. Follow existing tracker instructions for authorized
canonical updates. For cross-session recovery use the last available record and
live evidence. Session-only checkpoints require access to the previous conversation.
