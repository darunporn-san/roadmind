# RoadMind · Phase 2A visual redesign

Use the [approved references and registry](design/screen-registry.md). Review the [home](screenshots/phase-2a-redesign/home.png), [drive](screenshots/phase-2a-redesign/drive.png), [routes](screenshots/phase-2a-redesign/routes.png), [history](screenshots/phase-2a-redesign/history.png) and [profile](screenshots/phase-2a-redesign/profile.png) previews. Only development builds show these compositions. The drive button changes tabs. Other controls are visual samples except the layers button, which switches opaque mode.

## Driving Preparation extension

Use [06 Route Difficulty](design/06-route-difficulty.png) for RM-26 and [07 Driving Preparation](design/07-driving-preparation.png) for the hub. Keep the previous 25 layouts, typography, palette and five-tab floating navigation. Reuse GlassSurface, GlassCard, SurfaceCard, MetricGroup, RouteCard, map overlays and primary buttons.

The hub pairs a media panel with route facts, followed by section tabs, paired learning tiles and a full-width learning progress card. RM-26 pairs the map with numbered checkpoints, a factor breakdown and a study action. Preserve reading order on narrow displays and pair color with labels. Use solid surfaces for long text and critical information. The numbered list in 06 is an embedded section, not approval of a separate RM-28 screen.

Use explicit simulation labels for reference imagery and values. Never reuse generated imagery as real road evidence. Unavailable inputs remain unknown. Use the registry for panels 08–14. Visual Learning Detail remains pending.

References 01–05 govern shared styling. Apply existing tokens, opacity, shadows, icons, map styling and both themes to the new layouts. Adapt pale blue canvases, denser cards, extra pills, duplicate back arrows and iOS chrome to the Android system. Use reusable React Native elements and never embed a complete reference as a screen. The overview differs from individual panels in costs, difficulty and lesson counts. Use local inputs and documented rules for values.

Potential shared additions for later approval include a media sequence, numbered checkpoint list, lane diagram, rehearsal controls and preparation checklist.

## Tokens

Use `src/shared/theme/tokens.ts`. Light background/surface/secondary #F5F7FA/#FFFFFF/#EDF2F7. Dark #0B111B/#151E2B/#1D2939. Primary #0878FF and #4C8DFF. Use #0065DC under white text and #586478 for light secondary text to preserve contrast. Familiar #16B981, new #F5B942, warning #F59E0B, danger #EF4444, unknown #94A3B8. Pair colors with text or icons.

Platform Thai font, tabular metrics, 36 display, 26 title, 19 section, 17 card, 15 body, 13 supporting. Spacing 4/8/12/16/20/24/32. Screen inset 16, card/map/sheet/nav radii 18/20/26/32, button 52, minimum touch target 48. Below 360 dp use 12 sp navigation labels, 8 dp navigation margins and text-only dashboard metrics.

## Surfaces and maps

Use GlassSurface variants for light, dark, elevated, overlay, navigation, bottom sheet and fallback. Solid SurfaceCard for lists. Use one Android API 31+ blur target for the map label, with translucent fill on earlier systems. Opaque mode disables blur. Driving metrics use 98% opacity. Navigation uses the same five outline icons and bottom inset on every tab.

Local deterministic light/dark maps show pale roads, green familiar segments, blue active route, red destination and blue position marker. Alternative routes use green and amber with time labels. The gauge is a static 62 km/h sample. All values are simulated. No location or route provider is connected.

## Deviations

The map is schematic. Profile uses an outline car instead of the photo. The map and sheet are separate blocks. The reference notification icon is inset to clear the Expo Go gear. See [verification](testing.md).
