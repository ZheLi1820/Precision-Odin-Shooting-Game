# Minimal Training Range

A browser shooting game about control and release, built with HTML, CSS and vanilla JavaScript. One full-page arena changes visual design when switching between Precision and Odin. No dependencies, build step, external fonts, or network requests are required.

## Play

Open `index.html` in a modern desktop browser. Use a mouse or trackpad. Precision starts immediately: aim at the moving target and click. Three accepted shots unlock the optional Odin Mode button; misses count. Holding the button in Precision never repeats a shot. In Odin, hold the primary button to spray, and release to stop. Switch back whenever you like.

Each mode has its own count-up timer, target HP, movement phase, elimination count, shot count, respawn delay and remaining cooldown. Switching freezes the outgoing session and resumes the selected one. Pausing does not bypass cooldown. Timers start when a mode first becomes active and include aiming, cooldown and respawn time. Leaving the browser window or hiding the tab pauses the session; click Resume to continue. Leaving the arena stops continuous firing. Switching requires a fresh press to shoot.

The goal is 10 eliminations in each mode. There is no time limit and no time-based failure. Precision completes at 10 and freezes its timer and shooting. Odin pauses at 10 and shows a completion overlay with two choices: return to Precision or continue Odin. Continuing preserves the timer and elimination count, spawns a new target, and allows endless shooting beyond 10 without repeating the completion overlay. A fresh press starts firing again. Returning to Precision leaves the Odin completion screen saved until you return and choose to continue. Time to the first 10 eliminations is saved separately for comparison when viewing the Precision completion screen. Restart both modes clears both sessions and locks Odin again after confirmation. Progress is kept in memory during this page session; reloading closes that session and starts fresh.

## Starting values

| Setting | Precision | Odin |
| --- | --- | --- |
| Health | 200 | 200 |
| Head damage | 100 | 50 |
| Body damage | 10 | 25 |
| Shot interval | 3 seconds | 0.1 seconds |
| Respawn delay | 0.4 seconds | 0.15 seconds |
| Goal | 10 eliminations | 10 (completion popup; optional continuation) |
| Head size (width and height vs. original) | 55% | 55% |
| Movement speed vs. original | 195% | 195% |

`SETTINGS` at the top of `script.js` groups the playtesting values. Both modes use the shared `headScale` (`0.55`) and `movement.speed` (`0.15 * 1.3 * 1.5`, or `0.2925` arena widths/second at the center of the sweep). This speed is 150% of the previous Precision speed, or 195% of the original base speed. Head scale changes both width and height around the bottom center; the hit ellipse uses the same scale and anchor. Both modes share the same torso size, movement range and slight vertical drift. Movement slows toward reversals.

Adjust `unlockShots`, `goal`, `targetHealth`, `headScale`, `movement.speed`, damage, shot intervals, respawn delays and impact scale there. The base target size remains controlled by `--target-width` in `style.css`. The existing damage values, firing rates and cooldown rules are unchanged. Health is shown only by the bar under the target; there is no corner HP text.

Odin unlocks after three accepted Precision shots; its switch button lights up and becomes clickable without a bottom unlock message. Each Odin head/body hit restarts a short kick-and-shake animation on the visual head-and-body layer, alongside the existing sparks. The movement container and hit areas do not shake. Precision reactions are unchanged. Reduced-motion preferences still suppress decorative shake.

The entire circular head plate counts as a headshot, not only the painted central bullseye. Body collision follows a polygon around the torso. Transparent PNG padding is excluded. Cooldown clicks and interface clicks are not accepted shots. Accepted shots during the brief respawn are misses. One target can only produce one elimination.

## Artwork and interface

Precision now uses `assets/precision-crosshair-base.png`, the supplied gray-track and center-dot asset normalized to the original 418 × 627 canvas. Its green ring is a separate SVG circle: empty after a shot, full at cooldown readiness. Ring progress and upward-rounded countdown come directly from the saved cooldown, including mode switching and pause. The original crosshair PNG is retained but no longer used for Precision. Odin still uses its original crosshair PNG.

The six supplied PNGs are preserved in `assets/`: target head, body, Precision crosshair, Odin crosshair, hit effect and health bar. Their transparent padded canvases are framed with CSS for display. The health-bar PNG contains a fixed fill and is retained as a visual reference; the live health bar is CSS so it can show any HP value accurately. Cooldown arcs, live text, hit markers, hit labels, target shadows, room lighting, wall and floor are also generated in code.

The supplied room mockup is a visual reference. The asset pack has no clean room background, so CSS recreates its industrial wall, lights, floor perspective and measurement markings. Precision uses cool, pale concrete and restrained feedback. Odin changes the entire screen to a darker green-lit range, uses its supplied crosshair, larger impact effects and stronger target reactions. Reduced-motion preferences suppress shake and decorative animation without changing movement or rules.

## Files

- `index.html`: single interface and overlays.
- `style.css`: shared layout, full-page mode themes, artwork framing and animation.
- `script.js`: settings, independent mode states, shooting, collision, timers and input.
- `assets/`: the six supplied PNGs.

This is a new activity folder. Previous activities and source artwork were not edited.

The arena corner hints and the small explanatory text beside Click = Shoot / Hold = Spray are removed. The crosshair cooldown ring and countdown remain.
