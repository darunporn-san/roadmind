---
name: repo-explorer
description: Locate RoadMind entry points, feature code, dependencies, tests and documentation for a specific task using bounded searches.
---

# RoadMind Repo Explorer

Use one primary agent. Reuse fresh L0 and the task decision from
[Phase Manager](../phase-manager/SKILL.md), which invokes Context Loader if needed.
Check permission before implementation. Keep exploration read-only and within scope.
Use the screen mapper only for a requested navigation relationship.

## QUICK — default

1. Identify the task's screen ID, name, route, feature or symbol. Use the
   [lookup guide](../lookup.md) and existing indexes before opening source.
2. Start with the smallest relevant directory. Use exact names or a scoped
   search such as `rg -n -F 'HomePreview' src/app src/shared/components -g '*.tsx' -m 3`.
   Limit displayed matches. Check applicable nested AGENTS.md as paths become known.
3. Return the relevant file, symbol and line with its role. Stop once the task
   can proceed. Report unknowns instead of widening the search by default.

## TARGETED — when a file location alone is insufficient

Use L1 for a specific screen, module or feature. Read the relevant export,
handler or declaration. Follow the route wrapper to the component, then only
the direct imports needed to explain the behavior. Resolve aliases via tsconfig.
For services, providers, hooks and utilities, check the actual import and
definition before relying on planned architecture. Locate related assertions
by route, symbol, action label or fixture inside the matching test directory.
Distinguish a test candidate from an assertion covering the requested behavior.

## DEEP — exceptional

For complex architecture or cross-module dependencies, explain the unresolved
question and why direct references are insufficient. Apply SK-02 L2 criteria.
Trace one dependency at a time across the necessary boundaries. Stop when the
question is answered, a gate intervenes or evidence runs out.

## Return

Report mode, relevant paths and symbols, evidence revision, affected local
changes, gaps and next permitted action. Use the guide's scoped freshness check.
Reuse loaded sections. Avoid repository-wide scans, generated builds, caches,
node_modules, binaries, unrelated assets, large outputs and subagents.
Send findings to the authorized task and its handoff without changing indexes.
