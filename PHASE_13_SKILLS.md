# Phase 13: two changes to the Skills section only

Work on the `redesign` branch. Do not push or deploy. Change nothing outside the Skills section.

## 1. Bring back the highlight on skills I have used
In the 3D cluster, every skill linked to a project or experience must be clearly bright (solid text, visible border), both on load and after pressing "Clear". Unlinked skills stay dim.
- When a skill is selected, give it the accent fill. Other linked skills stay readable instead of fading to the unlinked style.
- Use the same linked-skill data as the list below, so the two always match.
- Check both light and dark themes.

## 2. Show the 3D cluster on mobile
- Show it at 767px and below, keeping the static version only for reduced motion or no WebGL.
- Swipe sideways to rotate, tap a skill to see where it is used. Vertical swipes must still scroll the page.
- With this many skills, use a taller canvas and a narrower, evenly spread layout so labels are readable (at least 11px), unclipped and not stacked on each other.
- Pause it when off screen. Only one content canvas should render at a time, as now.

## Testing
Check 320, 390 and 1210px with screenshots, including after selecting and clearing a skill. Report what you could not check, then commit locally.
