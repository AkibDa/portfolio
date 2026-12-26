# Phase 14: two fixes to Contrib "Try the search" only

Work on the `redesign` branch. Do not push or deploy. Change nothing outside this search demo, and keep the ranking logic as it is.

## 1. Stop the file cards overlapping
- Lay all cards out in a grid with clear gaps: the top 5 in a front row or two, in rank order, and the rest dimmed behind without sitting under them.
- No card, label or coloured backing may overlap another, at rest or after the animation, for all three example queries, a typed query and a query with no matches.
- File names must be fully readable, with each card's backing aligned to its text.

## 2. Show it on mobile
- At 767px and below, show the search box, examples, results and the 3D scene. Keep a static version only for reduced motion or no WebGL.
- Use a single column or two-column layout in a taller canvas, with text at least 11px. Vertical swipes must still scroll the page.
- Pause the canvas when off screen, with one content canvas rendering at a time.

## Testing
Screenshot all three examples at 320, 390 and 1210px and inspect them. Report what you could not check, then commit locally.
