// The slow puzzle: rings turn, settle one by one, and the wood grows darker
// and quieter as they do. When every ring is settled the session closes on
// a short breathing cue, then rests.
import { BREATH, MARKS_PER_RING, RING_COUNT, TOLERANCE } from './config.js';

/** How far a turns from b, folded into (-PI, PI]. */
export function angleDiff(a, b) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

export function createWorld(random) {
  const rings = [];
  for (let i = 0; i < RING_COUNT; i += 1) {
    const target = random() * Math.PI * 2;
    const away = 0.6 + random() * 1.2;
    const angle = target + (random() < 0.5 ? -away : away);
    rings.push({ angle, target, locked: false, marks: MARKS_PER_RING[i] });
  }
  return {
    rings, selected: 0, time: 0, dim: 0, progress: 0,
    phase: 'play', breathTime: 0, breathCycle: 0, justLocked: -1,
  };
}

export function lockedCount(world) {
  return world.rings.filter((ring) => ring.locked).length;
}

/** Turn the selected ring by `delta` radians; a ring that lands on its home settles. */
export function rotateSelected(world, delta) {
  if (world.phase !== 'play') return;
  const ring = world.rings[world.selected];
  if (!ring || ring.locked) return;
  ring.angle += delta;
  if (Math.abs(angleDiff(ring.angle, ring.target)) <= TOLERANCE) {
    ring.angle = ring.target;
    ring.locked = true;
    world.justLocked = world.selected;
  }
}

export function updateWorld(world, dt) {
  world.time += dt;
  const settled = lockedCount(world);
  world.progress = settled / world.rings.length;
  world.dim += (world.progress - world.dim) * Math.min(1, dt * 0.5);
  if (world.phase === 'play' && settled === world.rings.length) {
    world.phase = 'breathe';
    world.breathTime = 0;
    world.breathCycle = 0;
  } else if (world.phase === 'breathe') {
    world.breathTime += dt;
    const cycle = BREATH.inhale + BREATH.exhale;
    world.breathCycle = Math.floor(world.breathTime / cycle);
    if (world.breathCycle >= BREATH.cycles) world.phase = 'done';
  }
}

/** 0..1 through one breath: rises on the inhale, falls on the exhale. */
export function breathAmount(world) {
  const cycle = BREATH.inhale + BREATH.exhale;
  const t = world.breathTime % cycle;
  if (t < BREATH.inhale) return 0.25 + 0.75 * (t / BREATH.inhale);
  return 1 - 0.75 * ((t - BREATH.inhale) / BREATH.exhale);
}

export function breathWord(world) {
  const cycle = BREATH.inhale + BREATH.exhale;
  return (world.breathTime % cycle) < BREATH.inhale ? 'Breathe in…' : 'Breathe out…';
}
