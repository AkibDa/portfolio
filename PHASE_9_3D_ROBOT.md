# Phase 9: 3D robot, fly-in intro and full-screen chase

Work on the `redesign` branch. Do not push or deploy. This replaces the pendulum intro and the earlier robot movement and placement rules.

## 1. 3D robot
Rebuild the same original boxy robot as a real 3D model in React Three Fiber, built from primitives (no downloaded models):
- Rounded metallic body, glowing screen face with pixel eyes, antenna light, jointed arms, small thrusters with a particle trail.
- Soft key and rim lighting in the accent colour.
- The head and eyes follow the cursor or last touch; it leans into its direction of travel and hovers when idle.

## 2. Fly-in intro
- The robot starts small at the top-right corner and flies toward the viewer in a curved path, growing until its face screen fills the whole viewport.
- The view then passes through the screen to reveal the home page, and the robot shrinks to its resting spot.
- About 3 seconds, desktop and mobile. Any tap, click, scroll or key press skips it.
- If the 3D code is not ready within 1 second, show the page without waiting.

## 3. Chase (every screen width)
- Desktop: when the cursor gets close, the robot darts to a random spot anywhere in the viewport with a spin or barrel roll. After 4 dodges it tires out and can be caught.
- Touch: the first 2 taps make it dart away, the third catches it.
- A click on it always counts as a catch, even mid-flight after the dodges are used up.
- On catch: a 3D emote (wave, backflip, dance, spin or heart eyes), then smooth scroll to the next section. On the last section it returns to the top.
- It may pass over content while moving, but must come to rest where it covers no text or controls.
- Remove the 1284px minimum width for dodging.

## 4. Check the hero graph
On a window about 1210px wide the hero shows the flat SVG graph instead of the 3D one. Find out why and fix it, or tell me if the cause is the browser.

## Rules
- The robot's canvas must not block clicks on the page outside the robot itself.
- Pause rendering when the tab is hidden; limit pixel ratio to 1.5.
- Keyboard: focus and Enter go to the next section, with no dodging.
- Reduced motion or no WebGL: no intro or dodging; use the current SVG robot or a "Next section" button.
- List the exact conditions under which each effect is turned off, and what you could not check.
