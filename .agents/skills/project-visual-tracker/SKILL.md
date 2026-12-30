---
name: project-visual-tracker
description: Track RoadMind roadmap dependencies, phase gates, feature evidence, screen flows, approvals, blockers and next tasks. Use for project status and dashboard data refreshes.
---

Read docs/progress.md and docs/handoff.md first. Respect AGENTS.md and separate visual approval from authorization to proceed.

From the repository root run `node .agents/skills/project-visual-tracker/update.cjs`. Use `--check` for read-only validation and `--full` only on explicit request. Read just the relevant keys of project-state.json.

- Use roadmap for dependencies, progress and handoff for gates, registry for screen entries, and the latest audit for exceptions. Report conflicts. Never infer approval from a design label or a screenshot.
- Follow links by screen ID. Check blocked connections before presenting a flow. Shared preparation routes use screen parameters.
- After updating canonical records, rerun the script. For new routes or changed document formats, adjust the mapping in update.cjs against the specific source. Check the summary and validate.
- Report pending decisions, evidence gaps and the next authorized task. Stop at the gate.
