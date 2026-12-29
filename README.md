# Precision & Odin — Minimal Training Range

**TC5003 · Activity 05 · Individual class exercise**  
Teachers College, Columbia University

**[Play in your browser](https://zheli1820.github.io/Precision-Odin-Shooting-Game/)** · Desktop · Mouse or trackpad

Miss a shot in **Precision** and you have three seconds to watch the target drift past your crosshair. Miss in **Odin** and you can correct your aim while you’re still firing.

I designed the two modes around an emotional contrast. I wanted the wait after a miss in Precision to feel frustrating, so that switching to continuous fire in Odin would feel like a release. I kept the target’s movement and health the same in both modes and varied the firing rhythm, damage per hit, and visual feedback.

![Precision cooldown and single shots followed by sustained fire in Odin mode](assets/precision-odin-gameplay.gif)

## Try both modes

1. In **Precision**, click to fire. Wait for the ring around the crosshair to refill before firing again.
2. Fire three shots to unlock **Odin Mode**. Misses count. Clicks during cooldown don’t.
3. Switch to **Odin** and hold the mouse button to fire continuously. Switch back to Precision whenever you like.

Each mode tracks your time to 10 eliminations. There’s no time limit. Finish both modes to compare your times.

## Designing the feedback

| | Precision | Odin |
| --- | --- | --- |
| Firing rhythm | One click every 3 seconds | Hold for 10 shots per second |
| Damage per hit | 100 to the head, 10 to the body | 50 to the head, 25 to the body |
| Lighting | Pale concrete in cool light | A darker range with green lighting |
| Hit reaction | A slight dip or tilt | A sharp kick, a brief shake, and larger sparks |

**Where should the player look while waiting?** In Precision, I put the countdown and refill ring right on the crosshair so players can keep tracking the target. Both use the same timer that controls when the next shot can fire.

**How much can the target shake before it gets in the way?** In Odin, shots are just 100 milliseconds apart. I gave each hit a 160-millisecond shake, but I kept the hit area independent of that motion. It follows the target’s original path, so players can keep aiming even while the visible plates are shaking.

## Creative process and AI assistance

I made all gameplay and feedback design decisions for this solo exercise. I designed the target’s path and the visual transition between modes, including the change in lighting and crosshair. Through repeated playtests, I tuned the firing intervals, damage values, target speed, and the strength and duration of each hit reaction.

I designed the UI layout myself. For the target, crosshairs, hit effects, and reference images for the health bar and training range, I started with rough sketches of my own. I used AI to generate visual concepts from those sketches, then selected the ideas I wanted to keep and refined the visual direction.

I used AI tools to help implement the prototype in HTML, CSS, and vanilla JavaScript.

<details>
<summary>Implementation and local setup</summary>

Download or clone the repository and open [index.html](index.html) in a desktop browser. No installation or build step is required.

- [script.js](script.js) keeps a separate timer, target position, health, and cooldown for each mode. Switching back resumes that mode where you left it. Reloading the page resets both sessions.
- The `SETTINGS` object in [script.js](script.js) controls shot intervals, damage, target movement, and respawn delays. Each target starts with 200 HP.
- [style.css](style.css) controls lighting, hit reactions, and the interface. The reduced motion setting disables decorative shake and transitions while preserving target movement.
- [assets/](assets/) contains the target artwork, crosshairs, and hit effects. The live health bar uses CSS and the cooldown ring uses SVG.

</details>
