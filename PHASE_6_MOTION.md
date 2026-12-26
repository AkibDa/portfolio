# Phase 6: interactive architecture, more 3D and motion

Work on the `redesign` branch. Do not push or deploy. Keep the content, colours and the rule from Phase 5: nothing invented, and simulations are labelled "Illustration, not benchmark data".

## Batch A (build first, then stop for review)

### 1. Fix the hero graph
- Make nodes clearly visible: brighter emissive material, a soft glow and brighter edges.
- Show every label (`weather` is missing) with no overlaps at any default angle.
- Arrange tiers left to right so the execution order is obvious.
- Slow auto-rotation within a small angle; stop while the visitor interacts.
- Play "Run query" once automatically when the page loads.

### 2. Interactive architecture diagrams (Contrib and ORCA)
- Clicking or tapping a node highlights its upstream and downstream path and dims the rest.
- A side panel shows what the node does, its inputs, outputs and source file.
- A "Play" button walks a request through the diagram step by step, with moving dots on the arrows and a one-line caption for each step. Add Previous, Next and Reset.
- Nodes work with the keyboard. On mobile, stack the diagram vertically.

## Batch B (after my approval)

### 3. 3D retrieval scene for Contrib
Files from the sample search (Phase 5, item 3) appear as cards in 3D space. On a query, the top 5 fly forward in ranked order. Ranking comes from the real browser BM25 results.

### 4. Remaining Phase 5 items
The serial vs parallel toggle and skills linked to projects. Show the skills as a rotatable 3D cluster, with the plain list still visible below it.

### 5. Motion across the page
- Staggered hero entrance.
- Metric numbers count up once, ending on the exact values.
- Diagram arrows draw themselves on scroll.
- 3D tilt (CSS only) on the "Other projects" cards.
- The Experience timeline fills as you scroll, with the scraper steps lighting up in turn.

## Limits
- Text must be readable without waiting for any animation.
- Only one WebGL canvas renders at a time; pause the others when off screen.
- Lazy-load all 3D. With reduced motion or without WebGL, show static versions.
- No scroll hijacking and no custom cursor.
- Check 390px width, light mode and dark mode. Report anything you could not check.
