# Homepage hero and motion controls

**Status:** Implemented in the local Horizon checkout. Not pushed or deployed.

## Goal

Give the homepage hero the depth and clear focal point of the Horizon reference without copying its artwork or replacing the site's palette. The scene should work as a still image, and the motion control should stay easy to reach without competing with the introduction.

## Implementation order

1. **Compose the still scene.** Build a full-width pixel dawn in the existing Canvas 2D hero: an off-center sun partly hidden by a ridge, a dithered glow, and three layers of terrain. Keep the area behind the name and intro subdued. Frame the sun and foreground deliberately on narrow screens rather than relying on a desktop crop.
2. **Animate the sky, not the whole page.** Give the clouds a slow, time-driven drift at different speeds. Keep the terrain mostly still. The scene should move without pointer or scroll input, stop drawing when offscreen or the tab is hidden, and show the finished still artwork when the visitor requests reduced motion. Reuse the existing Canvas 2D and ambient-motion setup; no new dependencies.
3. **Replace the two large pause pills.** Put one compact pause/play button beside the fixed homepage theme switch so it's reachable at both the hero and Contact. Keep a 44 × 44 CSS px tap area, a visible keyboard focus indicator, and an accessible name that reflects the action. It controls both scenes and remembers the visitor's choice. System reduced motion takes precedence. Reserve the control's space before scripts initialize without exposing a nonfunctional button.
4. **Verify and polish locally.** Compare old and new still frames on desktop and phone in light and dark themes. Check that the name and intro remain readable over the painted scene, including at enlarged text sizes. Test idle animation, keyboard and touch activation, pause and resume across both scenes, preference persistence after reload, offscreen suspension, and reduced motion. Compare startup performance against the current build under the same conditions. Run `npm run build`, `npm run astro -- check`, and `git diff --check`.

## Out of scope

Keep the middle-section grain, Contact aurora artwork, overall page layout, and placeholder content unchanged. This plan does not authorize a GitHub push or deployment.
