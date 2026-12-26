# Phase 5: make it interactive

Work on the `redesign` branch. Do not push or deploy. This replaces the Phase 3 rules "remove the Three.js scene" and "subtle fades only". Keep the current content, layout order and colours.

**Rule:** every interaction must explain my work. Take agents, dependencies and behaviour from the real code. Never invent data. Anything simulated must be labelled "Illustration, not benchmark data".

## 1. 3D agent graph in the hero (the centrepiece)
- Replace the results panel on the right with a 3D graph of ORCA using React Three Fiber.
- Nodes are the real agents, arranged in depth by execution tier. Edges are the real dependencies from `orchestrator/engine.py`.
- Drag to rotate; hover or tap a node to see its name, what it does and what it depends on.
- A "Run query" button sends light pulses through the tiers in order, with agents in the same tier firing together.
- Move the four measured results, with their qualifiers, to a compact strip below the hero.
- Lazy-load the 3D code. Pause it when off screen. On mobile, without WebGL or with reduced motion, show a static SVG version. Dragging must not trap page scrolling.

## 2. ORCA: serial vs parallel toggle
Animate the same agents as a timeline in serial and then parallel mode. Do not show made-up millisecond values. Label it as an illustration.

## 3. Contrib: try the search
A small search box that runs BM25 in the browser over a fixed sample of real file paths and snippets from the public Contrib repo. Show ranked files and highlight matched terms. Offer three example queries. Label it "Simplified browser demo, not the full engine".

## 4. Clickable architecture diagrams
Clicking a node highlights its connections and shows a one-line explanation and the source file name. Make nodes keyboard accessible.

## 5. Skills linked to projects
Clicking a skill highlights the projects and experience that actually use it, according to the code or my content. Skills with no match are not clickable.

## 6. Visual polish
- A soft accent gradient and faint grid behind the hero.
- Scroll reveals, card hover lift with an accent border, and a timeline line for Experience.
- Remove the "Result" text column in the featured projects, since it repeats the metric cards.

## Checks
- The ORCA diagram shows 10 boxes (5 + 3 + risk + safety_rules), but the site says 9 agents. Check the code. If `safety_rules` is a rule step and not an agent, style and label it differently. If the count is wrong, tell me.
- Confirm that both Resume buttons open `Sk_Akib_Ahammed_Resume_Public.pdf`.
- `npm run build` passes. Report the bundle sizes and anything you could not check.

Build items 1 and 6 first, then stop for my review.
