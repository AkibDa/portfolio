# Phase 11: mobile 3D graph and hover border fill

Work on the `redesign` branch. Do not push or deploy.

## 1. 3D ORCA graph on mobile
- Show the same interactive 3D graph at 767px and below. Keep the SVG only for reduced motion or no WebGL.
- Swipe sideways to rotate, tap a node for details. Vertical swipes must still scroll the page.
- Fit all labels at 390px without overlap or clipping. A taller canvas or a rotated, top-to-bottom tier layout is fine.
- "Run query" works as on desktop. Pause rendering when off screen.

## 2. Border fill on hover
One reusable component for every element that currently highlights its border (experience, project, metric, skill, education and contact cards, and the buttons with outlines).
- The border starts drawing at the point on the edge nearest to where the cursor entered, and spreads both ways around the rounded rectangle.
- Progress follows time spent hovering: full after 1.5 seconds, then stays full.
- When the cursor leaves early, it retracts from its current progress (no jump).
- Keyboard focus fills from the top left.
- Touch: fills while the finger is held on the element, and must not block scrolling or taps.
- Replaces the instant border highlight. Reduced motion: keep the instant highlight.

## 3. Mobile fixes
- The robot covers text in the graph details panel. Make it smaller on mobile and rest it where it covers nothing, unless I dragged it there.
- The LinkedIn button wraps onto its own line in the hero. Keep the hero buttons tidy.

## Testing
Check 390px and 1210px. Report only what you saw working, and list what you could not check.
