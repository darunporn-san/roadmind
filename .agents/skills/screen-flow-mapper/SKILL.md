---
name: screen-flow-mapper
description: Trace requested RoadMind screen flows, route parameters and subviews by existing screen ID or name. Label navigation evidence and optionally produce scoped Mermaid diagrams.
---

# RoadMind Screen Flow Mapper

Reuse fresh L0 and the current [Phase Manager](../phase-manager/SKILL.md)
decision. Otherwise use Phase Manager first. Keep mapping read-only. Preserve
blockers, deferrals and approvals. Use one primary agent. No dashboard refresh.

## Map only the requested scope

1. Use the [lookup guide](../lookup.md). Match the exact ID or name in the screen
   registry. Distinguish RM screen IDs from FR feature IDs. Keep named children
   and the Hub under their existing names. Never assign new IDs.
2. Use the tracker mapping for candidate files, selectors and links. Check the
   relevant registry row, audit exceptions and current gate. Follow only the
   requested inbound and outbound edges. Keep blocked links visible.
3. Use L1 when implementation evidence is needed. Verify the route file,
   nearest layout and parent navigator. Trace re-exports to the actual handler.
   Check push, navigate, replace, back, links, tab actions and conditional guards
   where relevant. Match parameters at sender and receiver, including defaults.
   Distinguish route changes from local subviews, modals and bottom sheets.
4. Find relevant tests and execution evidence by action and destination.
   Check revision and changed paths before reusing evidence. Use L2 only for
   a justified unresolved dependency or conflict under SK-02. Explain why.

## Evidence per edge

- DOCUMENTED — requirements or design specify the relationship.
- IMPLEMENTED — source supports the action and destination.
- VERIFIED — recorded execution demonstrates this exact interaction. Cite
  revision or date, environment and outcome. Distinguish tests from emulator
  and device evidence. A screenshot or test definition alone is insufficient.
- MISSING — an expected action is absent, supported by an audited gap or
  inspection of the relevant controls. A failed text search alone is insufficient.
- UNVERIFIED — insufficient or stale evidence. Identify the missing check.
- CONFLICT — documentation and observed behavior disagree. Cite both and
  retain the stricter gate. For an absent expected edge report MISSING and
  note the discrepancy. Keep approval conflicts separate from navigation.

## Return

Use compact rows with screen ID, name, source and component, route, parent,
entry points, outgoing actions and parameters, subviews and overlay relationships,
tests, design panel and verification status. Cite paths and lines or headings.
Label each edge independently. Report blockers, revision and next permitted action.

For requested diagrams only, use Mermaid flowchart LR with local node aliases
and existing names or IDs as labels. Label edges with trigger and evidence.
Use dotted edges for gaps and blocked actions. Limit to the named screen,
feature, navigation group or modal. Expand to the full app only on explicit request.

```mermaid
flowchart LR
  a["RM-17 Route Comparison"] -->|Select alternative · IMPLEMENTED| b["RM-18 Route Preview"]
  a -.->|Direct entry · MISSING H05| c["Hub"]
```

Example evidence: src/shared/planning/Screens.tsx, RouteComparison and
docs/phase-2h-audit.md, H05. Recheck before reuse. Never infer approval.
