# Phase 8: chase the robot

Work on the `redesign` branch. Do not push or deploy.

## 1. Slower intro
Make the swing about 3.5 seconds with a smooth, natural pendulum ease. It stays skippable.

## 2. Replace the scroll rail with a roaming robot
- Remove the right-edge cable rail and its markers.
- The robot perches in empty space, zig-zagging: right side, then left, then right, changing per section. It travels in a slow, curved hop (about 0.9s).
- Desktop: when the cursor comes near, it hops to another empty spot. After 2 dodges it stays still and can be caught.
- Touch screens: no dodging. One tap catches it.
- When caught, it emotes for about 0.6s, then scrolls smoothly to the next section. Vary the emotes: wave, spin, happy eyes, surprised eyes, little dance.
- On the last section it points up, and a tap returns to the top.
- Add idle behaviour: blinking, looking toward the cursor, an occasional wave.
- A small hint, "Catch me to continue", shows only until the first catch.

## 3. Faster Experience animation
When the section enters the screen, light up steps 01 to 04 within 0.8s in total. Do not tie them to scroll position.

## 4. Small graph fix
Add the missing T1 label and keep T3 and T4 from crowding each other.

## Rules
- The robot never covers text, links, buttons or the 3D graph, at 390px or desktop. If there is no empty space, it waits in a bottom corner.
- Normal scrolling, the browser scrollbar and the navbar links keep working.
- The robot is a real button: keyboard users can focus it and press Enter, with no dodging.
- With reduced motion: no intro, dodging or hopping; show a simple "Next section" button.
- Report what you could not check.
