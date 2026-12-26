# Phase 10: bug fix, drag, new intro and skill icons

Work on the `redesign` branch. Do not push or deploy.

## 1. Fix first: the second click does nothing
Steps: load the page, click the robot (it goes to Featured projects), click it again (nothing happens).
Expected: every click moves to the next section, in order, through to Contact and then back to the top.
Find the actual cause before changing code. Check for a busy/emoting flag that never resets, "current section" detection failing on the tall Featured projects section, and the button being out of line with the 3D model. Tell me the cause. Test every section in sequence.

## 2. Pick up and place the robot
- Press and drag to carry it (mouse and touch). It dangles and reacts while held.
- A movement of more than 8px is a drag, not a click, and must not change section.
- It stays where I drop it, including after scrolling and section changes, and stops dodging. Keep it inside the viewport.
- Double-click or double-tap lets it roam again, without also jumping two sections.
- Before it has been placed, desktop dodging stops after 3 dodges. On touch, dragging works immediately.

## 3. New intro (replaces the fly-in)
"Boot-up", about 4 seconds, skippable with any input:
1. Robot parts fly in from the edges and snap together.
2. Its eyes power on.
3. It fires a scanning beam across the screen. The page appears first as a wireframe and turns solid behind the beam.
4. It hops to its resting spot.
Page content loads underneath. Keep the 1-second timeout for the 3D code.

## 4. Skills with icons
- Replace the spheres with tool icons from the `simple-icons` or `devicon` packages. Do not draw or invent logos. If a tool has no icon there, use a neutral icon with its name.
- Keep names visible, with no overlapping labels, in both themes.
- Add these, without removing existing skills:
  - ML: Feature engineering, Neural networks, Data preprocessing
  - Tools: GitHub, Jupyter Notebook, Google Colab, VS Code, PyCharm
  - LLM and inference: Qwen, MLX, KV/prefix caching
  - Retrieval and data: BM25, Web scraping, Entity extraction, Deduplication
- Link a skill to a project or experience only where my content or code shows it was used.

## 5. Small fixes
- The hero graph's `ocean_state` label is cut off and the T1 label is missing.
- The robot came to rest on top of the skill chips. Unless I placed it there, it must not cover content.

## Testing
You may install Playwright as a dev-only tool for testing clicks, dragging and screenshots at 390px and 1210px. If it cannot run, say what you could not check. Do not report anything as working unless you saw it work.
