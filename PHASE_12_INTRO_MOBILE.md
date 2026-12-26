# Phase 12: energy blast intro and mobile responsiveness

Work on the `redesign` branch. Do not push or deploy. Keep everything else as it is.

## 1. New intro (replaces boot-up), about 4 seconds
1. The 3D robot flies in from the top right on a curved path, growing as it comes toward the viewer.
2. It stops at centre and charges an orb between its hands: swirling particles, rising glow, slight camera shake.
3. It fires the orb toward the viewer. The blast grows until the accent-coloured light fills the screen.
4. The light opens outward as a ring to reveal the home page, and the robot flies to its resting spot.

- Use an original pose and effect; do not copy any anime or film move.
- One smooth brightening only: no strobing or rapid flashes.
- Skippable with any tap, click, scroll or key.
- Today the intro is skipped if 3D is not ready within 1 second, which can make slow phones show a static page. In that case play a lightweight CSS/SVG version of the same sequence instead.
- Reduced motion: no intro.

## 2. Mobile responsiveness
Check every section, the menu, both diagrams and the intro at 320, 360, 390, 430 and 768px, in portrait and landscape.
- No horizontal scrolling, clipped text or overlapping elements.
- Tap targets at least 44px.
- Diagrams stack or scale so labels stay readable (at least 11px).
- Use `100dvh` for full-screen effects so mobile browser bars do not cut them off.
- The robot and its hint never cover text while scrolling. Hide the hint on mobile after a few seconds.
- Take a full-page screenshot at each width and inspect it before reporting.

## 3. Fix the console error
`removeChild` error from drei `<Html>` unmounting. Fix it and confirm the console is clean.

## Report
List what you fixed at each width, what you saw working and what you could not check. Then commit locally.
