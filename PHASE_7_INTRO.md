# Phase 7: robot intro and interactive scroll rail

Work on the `redesign` branch. Do not push or deploy.

## The character
An original, small, boxy robot: square head, one wide screen for a face showing simple pixel eyes, short antenna, stubby arms. Slate grey body with accent-colour lights, matching the site. Do not base it on any existing character or franchise.

## Intro (home page load, desktop and mobile)
- The robot swings across the screen once on a glowing network cable with a plug at the end, leaving a short trail of data dots.
- The page is revealed behind it. Total length under 2.5 seconds.
- Any tap, click, scroll or key press skips it.
- The page content loads underneath and never waits for the animation.

## Scroll rail (after the intro)
- The robot lands at the top of a thin cable on the right edge.
- It slides down the cable as the visitor scrolls, and tilts with scroll speed.
- Dragging the robot scrolls the page. Markers for Projects, Experience, Skills and Contact are clickable.
- Keep normal page scrolling and the browser's own scrollbar.
- On mobile, make the robot smaller, give it a touch target of at least 44px, and make sure it never covers text or buttons.

## Limits
- Use SVG and CSS or Framer Motion, not another WebGL canvas.
- With reduced motion: no intro, and a plain progress rail.
- Keyboard users can reach the section markers.
- Check 390px and 1440px, and report anything you could not check.
