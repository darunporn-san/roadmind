# RoadMind UI design freeze · ACTIVE

The user explicitly activated the freeze after Phase 2 approval. The [evidence index](screenshots/phase-2h-3/index.md) lists every view, its exact reference panel, current capture, comparison, deviation and approval. The [registry](design/screen-registry.md) defines navigation. The [design system](design-system.md) and [tokens](../src/shared/theme/tokens.ts) govern implementation.

| Approved reference set | Views | Screen approval |
|---|---|---|
| 01 core, 02 road intelligence, 03 history | RM-01–05, RM-06–10, RM-11–15 | Approved |
| 04 planning | RM-16–20 | Approved |
| 05 settings | RM-21–25 | Approved |
| 06 difficulty, 07 preparation, 08 learning, 09 points and lanes | RM-26, Hub, RM-27, RM-28, RM-29, Critical Point Detail, Visual Learning Detail | Approved including current lesson viewer |
| 10 destination and parking, 11 rehearsal | RM-30, RM-31, Parking Entrance Guide, RM-32 | Approved |
| 12 departure, 13 cost, 14 overview lower panel 4 | RM-33, RM-34, RM-35 | Approved |

## Baseline

Keep the five floating tabs in Home, Drive, Routes, History, Profile order. Preserve layout, hierarchy, map and sheet positions, card proportions, outline icons, safe areas, shadows and glass opacity. Reuse GlassSurface, SurfaceCard, MetricGroup, RouteCard and GlassButton. Use solid surfaces for long or critical text.

Light surfaces #F5F7FA / #FFFFFF / #EDF2F7 and dark #0B111B / #151E2B / #1D2939. Primary #0878FF / #4C8DFF. Preserve Thai platform type, tabular metrics, 16 dp insets, 18/20/26/32 dp card/map/sheet/navigation radii, 48 dp targets and System theme behavior.

Approved 2B–2D captures include schematic maps, Android chrome, platform spacing and shared icons. Accepted differences include illustrative vehicle and road art, scrollable lower actions, buffer controls and weekly trip counts. The current lesson detail capture is the baseline.

Replace mock data and interactions incrementally. Follow existing tokens for loading, empty, error, permission and offline states. Document the reason and affected screens for significant changes, obtain approval before redesign, then verify each affected screen on Android.
