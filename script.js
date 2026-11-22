'use strict';

// Starting points for playtesting. Speeds use fractions of the arena width/second.
const SETTINGS = {
  unlockShots: 3,
  goal: 10,
  targetHealth: 200,
  headScale: 0.55, // Shared visual size and headshot geometry in both modes.
  movement: { speed: 0.15 * 1.3 * 1.5, horizontalRange: 0.29, verticalRange: 0.025 },
  precision: {
    headDamage: 100, bodyDamage: 10, shotInterval: 3, respawnDelay: 0.4, impactScale: 1
  },
  odin: { headDamage: 50, bodyDamage: 25, shotInterval: 0.1, respawnDelay: 0.15, impactScale: 1.45 }
};

const $ = id => document.getElementById(id);
const arena = $('arena');
const target = $('target');
const modeNames = { precision: 'Precision', odin: 'Odin' };
const makeSession = () => ({ elapsed: 0, eliminations: 0, shots: 0, health: SETTINGS.targetHealth,
  cooldown: 0, respawn: 0, phase: 0, milestoneTime: null, complete: false, continued: false });
let sessions = { precision: makeSession(), odin: makeSession() };
let mode = 'precision';
let unlocked = false;
let paused = false;
let holding = false;
let pointerInside = false;
let pointer = { x: 0, y: 0 };
let lastFrame = performance.now();
let recoilTimeout;
const current = () => sessions[mode];
const running = () => !paused && !document.hidden && !$('restart-dialog').open && !current().complete;
const formatTime = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

function stopFiring() {
  holding = false;
  current().cooldown = Math.max(0, current().cooldown);
  $('crosshair').classList.remove('firing');
}

function clearEffects() {
  $('effects').replaceChildren();
  target.classList.remove('hit', 'head-hit');
  arena.classList.remove('recoil');
  clearTimeout(recoilTimeout);
}

function setPointer(event) {
  const rect = arena.getBoundingClientRect();
  pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  $('crosshair').style.left = `${pointer.x}px`;
  $('crosshair').style.top = `${pointer.y}px`;
}

function placeTarget() {
  const s = current();
  const halfWidth = target.offsetWidth / 2;
  const availableRange = Math.max(0, (arena.clientWidth / 2 - halfWidth - 25) / arena.clientWidth);
  const amplitude = Math.min(SETTINGS.movement.horizontalRange, availableRange);
  target.style.left = `${(0.5 + amplitude * Math.sin(s.phase)) * 100}%`;
  target.style.top = `${(0.49 + SETTINGS.movement.verticalRange * Math.sin(s.phase * 0.7)) * 100}%`;
  target.hidden = s.respawn > 0 || s.complete;
  $('health-fill').style.width = `${s.health / SETTINGS.targetHealth * 100}%`;
}

function precisionCooldownDisplay(remaining) {
  // Match shoot()'s existing readiness tolerance. Round the countdown upward
  // so it never says 0.0 while the shot is still blocked.
  const ready = remaining <= 0.00001;
  const progress = ready ? 1 : Math.max(0, Math.min(1,
    1 - remaining / SETTINGS.precision.shotInterval));
  return { ready, progress, text: ready ? '' : (Math.ceil(remaining * 10) / 10).toFixed(1) };
}

function draw() {
  const s = current();
  $('timer').textContent = formatTime(s.elapsed);
  $('eliminations').textContent = s.eliminations;
  const cooldownDisplay = precisionCooldownDisplay(s.cooldown);
  const isCooling = mode === 'precision' && !cooldownDisplay.ready;
  $('cooldown-arc').style.strokeDashoffset = 100 * (1 - cooldownDisplay.progress);
  $('crosshair-time').textContent = isCooling ? cooldownDisplay.text : '';
  placeTarget();
}

function updateChrome() {
  const precision = mode === 'precision';
  document.body.dataset.mode = mode;
  target.style.setProperty('--head-scale', SETTINGS.headScale);
  $('goal').textContent = SETTINGS.goal;
  $('mode-name').textContent = `${modeNames[mode]} Mode`;
  $('lane-number').textContent = precision ? '01' : '02';
  $('input-label').textContent = precision ? 'Click = Shoot' : 'Hold = Spray';
  $('crosshair-img').src = precision ? 'assets/precision-crosshair-base.png' : 'assets/odin-crosshair.png';
  arena.setAttribute('aria-label', precision ? 'Precision shooting area. Click to shoot; three seconds between shots.' : 'Odin shooting area. Hold the primary mouse button to shoot continuously.');
  const switchButton = $('switch-mode');
  switchButton.disabled = precision && !unlocked;
  switchButton.classList.toggle('odin-ready', precision && unlocked);
  switchButton.replaceChildren(document.createTextNode(precision ? 'Odin Mode' : 'Precision Mode'));
  $('pause-overlay').hidden = !paused || current().complete;
  $('complete-overlay').hidden = !current().complete;
  if (current().complete) showCompletion();
  draw();
}

function switchMode() {
  if (mode === 'precision' && !unlocked) return;
  advance(performance.now());
  stopFiring();
  clearEffects();
  mode = mode === 'precision' ? 'odin' : 'precision';
  // A deliberate switch resumes the selected mode; each session's clocks stay independent.
  paused = false;
  lastFrame = performance.now();
  updateChrome();
}

function showCompletion() {
  const both = sessions.precision.milestoneTime !== null && sessions.odin.milestoneTime !== null;
  $('complete-eyebrow').textContent = both ? 'Both sessions complete' : 'Session complete';
  $('complete-title').textContent = both ? 'Control. Then release.' : `${modeNames[mode]} complete.`;
  $('complete-detail').textContent = `${SETTINGS.goal} targets eliminated in ${formatTime(current().milestoneTime)}. There was never a time limit.`;
  $('complete-switch').textContent = `Return to ${mode === 'precision' ? 'Odin' : 'Precision'} Mode`;
  $('complete-continue').hidden = mode !== 'odin';
  $('comparison').hidden = !both;
  $('comparison').replaceChildren();
  if (both) {
    for (const key of ['precision', 'odin']) {
      const item = document.createElement('div');
      item.textContent = modeNames[key];
      const time = document.createElement('span');
      time.textContent = formatTime(sessions[key].milestoneTime);
      item.append(time);
      $('comparison').append(item);
    }
  }
}

function addEffect(element, lifetime) {
  $('effects').append(element);
  setTimeout(() => element.remove(), lifetime);
}

function impact(x, y, region, damage) {
  const flash = document.createElement('div');
  flash.className = `impact ${region === 'head' ? 'headshot' : ''}`;
  flash.style.left = `${x}px`;
  flash.style.top = `${y}px`;
  // The common scale setting makes feedback easy to tune without changing artwork.
  flash.style.zoom = SETTINGS[mode].impactScale / (mode === 'odin' ? 1.45 : 1);
  const image = document.createElement('img');
  image.src = 'assets/hit-effect.png';
  image.alt = '';
  flash.append(image);
  addEffect(flash, 240);
  const marker = document.createElement('div');
  marker.className = 'hit-marker';
  marker.style.left = `${x}px`;
  marker.style.top = `${y}px`;
  addEffect(marker, 260);
  const label = document.createElement('span');
  label.className = 'shot-text';
  label.style.left = `${x}px`;
  label.style.top = `${y - 18}px`;
  label.textContent = `${region === 'head' ? 'HEADSHOT' : 'HIT'} −${damage}`;
  addEffect(label, 680);
  target.classList.remove('hit', 'head-hit');
  void target.offsetWidth;
  target.classList.add(region === 'head' ? 'head-hit' : 'hit');
  if (mode === 'odin' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // The animated plates are visual children; target position and collision stay stable.
    arena.classList.remove('recoil');
    void arena.offsetWidth;
    arena.classList.add('recoil');
    clearTimeout(recoilTimeout);
    recoilTimeout = setTimeout(() => arena.classList.remove('recoil'), 95);
  }
}

function inPolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i], [xj, yj] = points[j];
    if (((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function hitRegion() {
  if (current().respawn > 0 || current().complete) return null;
  const a = arena.getBoundingClientRect(), t = target.getBoundingClientRect();
  const x = (pointer.x - (t.left - a.left)) / t.width;
  const y = (pointer.y - (t.top - a.top)) / t.height;
  // Scale around the bottom center, matching the head's CSS transform so it
  // stays attached to the torso. Both modes use the same geometry.
  const headScale = SETTINGS.headScale;
  const radiusX = 0.26 * headScale;
  const radiusY = 0.155 * headScale;
  const centerY = 0.31 - radiusY;
  if (((x - 0.5) / radiusX) ** 2 + ((y - centerY) / radiusY) ** 2 <= 1) return 'head';
  return inPolygon(x, y, [[0.24,0.31],[0.76,0.31],[1,0.47],[0.93,0.95],[0.07,0.95],[0,0.47]]) ? 'body' : null;
}

function shoot() {
  const s = current();
  if (!running() || !pointerInside || s.cooldown > 0.00001) return false;
  s.shots++;
  s.cooldown += SETTINGS[mode].shotInterval;
  if (mode === 'precision' && !unlocked && s.shots >= SETTINGS.unlockShots) unlocked = true;
  const region = hitRegion();
  if (region) {
    const damage = SETTINGS[mode][`${region}Damage`];
    s.health = Math.max(0, s.health - damage);
    impact(pointer.x, pointer.y, region, damage);
    if (s.health === 0) {
      s.eliminations++;
      if (s.eliminations >= SETTINGS.goal && s.milestoneTime === null) s.milestoneTime = s.elapsed;
      if (s.eliminations >= SETTINGS.goal && (mode === 'precision' || !s.continued)) {
        s.complete = true;
        stopFiring();
      } else s.respawn = SETTINGS[mode].respawnDelay;
    }
  } else {
    const mark = document.createElement('span');
    mark.className = 'miss-mark';
    mark.style.left = `${pointer.x}px`;
    mark.style.top = `${pointer.y}px`;
    addEffect(mark, 720);
  }
  updateChrome();
  return true;
}

function advance(now) {
  const dt = Math.max(0, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!running()) return;
  const s = current();
  s.elapsed += dt;
  // Keep the small frame remainder during held fire, so 60 Hz rendering does
  // not silently turn a 10-shot/second setting into an 8–9-shot/second weapon.
  s.cooldown = holding && mode === 'odin'
    ? Math.max(-0.2, s.cooldown - dt) : Math.max(0, s.cooldown - dt);
  s.phase += dt * SETTINGS.movement.speed / SETTINGS.movement.horizontalRange;
  if (s.respawn > 0) {
    s.respawn = Math.max(0, s.respawn - dt);
    if (s.respawn === 0) s.health = SETTINGS.targetHealth;
  }
  placeTarget();
}

function frame(now) {
  advance(now);
  if (holding && mode === 'odin' && running()) {
    for (let catchUp = 0; catchUp < 3 && current().cooldown <= 0.00001; catchUp++) {
      if (!shoot()) break;
    }
  }
  draw();
  requestAnimationFrame(frame);
}

arena.addEventListener('pointerenter', event => {
  pointerInside = true;
  arena.classList.add('pointer-inside');
  setPointer(event);
});
arena.addEventListener('pointermove', setPointer);
arena.addEventListener('pointerleave', () => {
  pointerInside = false;
  arena.classList.remove('pointer-inside');
  stopFiring();
});
arena.addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('.overlay')) return;
  event.preventDefault();
  pointerInside = true;
  setPointer(event);
  advance(performance.now());
  if (!running()) return;
  holding = mode === 'odin';
  $('crosshair').classList.toggle('firing', holding);
  shoot();
});
window.addEventListener('pointerup', stopFiring);
window.addEventListener('pointercancel', stopFiring);
function pauseSession() {
  advance(performance.now());
  paused = true;
  stopFiring();
  clearEffects();
  updateChrome();
}
window.addEventListener('blur', pauseSession);
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseSession(); });
$('resume-button').addEventListener('click', () => {
  paused = false;
  lastFrame = performance.now();
  updateChrome();
});
$('switch-mode').addEventListener('click', switchMode);
$('complete-switch').addEventListener('click', switchMode);
$('complete-continue').addEventListener('click', () => {
  if (mode !== 'odin' || !current().complete) return;
  stopFiring();
  clearEffects();
  current().complete = false;
  current().continued = true;
  current().respawn = SETTINGS.odin.respawnDelay;
  paused = false;
  lastFrame = performance.now();
  updateChrome();
});
$('restart').addEventListener('click', () => {
  advance(performance.now());
  stopFiring();
  $('restart-dialog').showModal();
});
$('cancel-restart').addEventListener('click', () => $('restart-dialog').close());
$('restart-dialog').addEventListener('close', () => { lastFrame = performance.now(); });
$('confirm-restart').addEventListener('click', () => {
  $('restart-dialog').close();
  sessions = { precision: makeSession(), odin: makeSession() };
  mode = 'precision';
  unlocked = false;
  paused = false;
  stopFiring();
  clearEffects();
  lastFrame = performance.now();
  updateChrome();
});
window.addEventListener('resize', placeTarget);
updateChrome();
requestAnimationFrame(frame);
