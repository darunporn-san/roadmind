---
name: ui-validator
description: Compare relevant RoadMind screens with approved design panels, assess screenshot freshness and report visual, interaction, navigation and accessibility evidence separately.
---

# RoadMind UI Validator

Use one primary agent. Reuse fresh L0 and the exact action decision from
[Phase Manager](../phase-manager/SKILL.md), which loads Context Loader if needed.
Keep validation read-only. Never edit UI, initiate repairs, grant approval,
activate the freeze or advance phases. Respect approved designs and AGENTS.md.

## Modes

- QUICK (default) — One screen or visual issue. Use the latest valid evidence
  and inspect only relevant components. Report visible differences and gaps.
- TARGETED — Feature or affected group. Compare relevant states, themes and
  devices. Check interaction and navigation records for affected paths.
- FULL — Only for authorized full review, closure, release, major design system
  or cross-screen layout changes. Explain the scope. Never default to all screens.

## Match the screen and reference

1. Use the [lookup guide](../lookup.md) and [screen registry](../../../docs/design/screen-registry.md)
   for the existing RM ID, name, state and exact panel. Keep named children as
   named. Use [Screen Flow Mapper](../screen-flow-mapper/SKILL.md) for relevant
   routes, parameters or overlays. Reuse current mappings. Check the actual
   implementation with Repo Explorer only for necessary L1 questions.
2. Check the [design system](../../../docs/design-system.md), [tokens](../../../src/shared/theme/tokens.ts)
   and [freeze record](../../../docs/design-freeze.md) only for applicable criteria.
   Identify the approved revision, panel, state, theme and viewport assumptions.
   Recency and design labels alone do not establish approval. Mark provisional
   or missing references UNVERIFIED. Report CONFLICT with both sources and
   retain the stricter gate. Never invent a requirement or missing reference.
3. Use the [evidence index](../../../docs/screenshots/phase-2h-3/index.md) as a
   historical starting point. Check newer [verification](../../../docs/testing.md)
   and [issue records](../../../docs/phase-2h-audit.md) for the selected view.
   Match the exact screen, selection, data, locale, scroll position and theme.
   Verify current H-series dispositions. Preserve deferrals and dated history.
   Never reopen a resolved issue or close an open issue by inference.

## Evidence and freshness

Record capture method, date, platform, device, viewport, theme, state and app
revision. Check relevant source, shared components, tokens, assets and local
changes against the capture baseline. A matching HEAD alone is insufficient.
If freshness is unknown, mark the affected result UNVERIFIED. Keep the historical
observation. Distinguish design image, browser render, Android emulator and
physical device. Label mock data, Expo Go or native build and historical status
separately. Browser evidence cannot establish Android behavior.

Use existing evidence first. Only capture when explicitly authorized and supported.
Never automatically start or stop emulators, launch apps, build, install APKs,
change permissions or device settings, or generate an inventory. If unavailable,
report the missing evidence. Never fabricate captures.

## Compare only applicable criteria

- Layout — hierarchy, alignment, padding, margins, spacing, dimensions, safe
  areas, overflow, clipping, overlap, scrolling and bottom navigation.
- Style — typography, weight, colors, tokens, radii, icons, dividers, shadows,
  glass, cards, maps and theme consistency. For UI phases compare each affected
  approved panel with actual Android captures. Check Light, Dark and System.
  Use a Light-only reference for structure only when checking other themes.
- Content — Thai and English labels, wrapping, truncation, data and loading,
  empty and error states. Check relevant viewport and text scaling differences.
- Interaction — buttons, selections, disabled states, modals, sheets, tabs,
  back, route parameters and touch targets. Require execution evidence.
- Accessibility — labels, roles, contrast, target size, scaling and focus.
  Use semantic and interaction evidence. Screenshots alone cannot prove compliance.

## Report

Assess each dimension independently using PASS, FAIL, PARTIAL, UNVERIFIED,
NOT_APPLICABLE, CONFLICT or DEFERRED. Visual PASS requires a fresh matching
capture and approved reference. Source or unit tests cannot prove visual or
runtime PASS. Visual PASS grants no navigation approval. Implementation alone
cannot prove interaction. Record only observed differences. Separate approved
deviations, environment overlays and preferences from requirement violations.
Avoid invented measurements or similarity scores.

Use existing finding IDs and severity conventions. For a new observation use a
report-local ID and CRITICAL, HIGH, MEDIUM, LOW or INFO if no convention applies.
Use [Handoff Manager](../handoff-manager/SKILL.md) Visual and Functional entries
with shared evidence references. Keep findings concise and report next actions.

    task_id: … | phase: … | validation_mode: … | screen_ids: …
    design_revision: … | design_approval: … | application_revision: …
    platform: … | device: … | viewport: … | theme: … | screen_state: …
    evidence_type: … | capture_method: … | design_references: … | screenshot_references: …
    findings: … | visual_status: … | interaction_status: … | navigation_status: …
    accessibility_status: … | limitations: … | approval_required: … | next_allowed_action: …

Each finding: ID, screen ID, category, severity, expected and observed behavior,
evidence, source if known, status, recommended action and required approval.
