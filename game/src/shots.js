// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// slow autopilot that turns the unsettled rings toward home, so the frame is
// what a short session really looks like and the same seed always gives it.
import { BREATH, STEP } from './config.js';
import { angleDiff, lockedCount, rotateSelected, updateWorld } from './world.js';

const TURN_SPEED = 0.35;

function autopilotStep(world) {
  let ring = world.rings[world.selected];
  if (!ring || ring.locked) {
    const next = world.rings.findIndex((r) => !r.locked);
    if (next < 0) return false;
    world.selected = next;
    ring = world.rings[next];
  }
  const d = angleDiff(ring.target, ring.angle);
  const delta = Math.max(-TURN_SPEED * STEP, Math.min(TURN_SPEED * STEP, d));
  rotateSelected(world, delta);
  return true;
}

/** Set `world` to the named scene and return the screen to draw over it. */
export function stageShot(name, world) {
  if (name === 'play') {
    let t = 0;
    while (t < 45 && lockedCount(world) < 2) {
      autopilotStep(world);
      updateWorld(world, STEP);
      t += STEP;
    }
    return { screen: 'play' };
  }
  if (name === 'end') {
    let t = 0;
    while (t < 120 && world.phase === 'play') {
      autopilotStep(world);
      updateWorld(world, STEP);
      t += STEP;
    }
    let b = 0;
    while (b < BREATH.inhale * 0.5) { updateWorld(world, STEP); b += STEP; }
    return { screen: 'breathe' };
  }
  let t = 0;
  while (t < 2) {
    autopilotStep(world);
    updateWorld(world, STEP);
    t += STEP;
  }
  return { screen: 'play' };
}
