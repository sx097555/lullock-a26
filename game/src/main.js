// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The session moves from
// play to a breathing cue to rest; there is no score and no fail state.
//
// ?seed=N fixes the puzzle. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it, and sets window.__shotReady
// for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, updateWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';
import { createAudio, setAudioDim, playChime } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
let world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
let lastLocked = -1;

createInput(canvas, world, audio, () => {
  world = createWorld(createRandom(seed));
  lastLocked = -1;
});

function paint(screen) {
  renderer.draw(world, screen);
  if (world.justLocked !== lastLocked && world.justLocked >= 0) {
    lastLocked = world.justLocked;
    playChime(audio);
    world.justLocked = -1;
  }
  const settled = world.rings.filter((r) => r.locked).length;
  status.textContent = world.phase === 'breathe'
    ? 'All rings settled. Breathe slowly now.'
    : world.phase === 'done'
      ? 'Sleep well. The forest is quiet now.'
      : `${settled} of ${world.rings.length} rings settled. Drag to turn a ring.`;
}

if (shot) {
  const scene = stageShot(shot, world);
  paint(scene.screen);
  paint(scene.screen);
  window.__shotReady = true;
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      updateWorld(world, STEP);
      acc -= STEP;
    }
    setAudioDim(audio, world.dim);
    paint(world.phase);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
