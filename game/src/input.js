// Mouse and keyboard: drag to turn the chosen ring, click a ring to choose it,
// arrow keys to turn it a little, number keys to pick a ring, R to begin again.
import { rotateSelected } from './world.js';
import { ensureAudio } from './audio.js';
import { ringCenter, ringRadii } from './render.js';

export function createInput(canvas, world, audio, onRestart) {
  let dragging = false;
  let lastX = 0;

  function pickRing(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const c = ringCenter(canvas.width, canvas.height);
    const radii = ringRadii(canvas.width, canvas.height);
    const dist = Math.hypot(x - c.x, y - c.y);
    let best = 0;
    let bestGap = Infinity;
    for (let i = 0; i < radii.length; i += 1) {
      const gap = Math.abs(dist - radii[i]);
      if (gap < bestGap) { bestGap = gap; best = i; }
    }
    if (bestGap < 34) world.selected = best;
  }

  canvas.addEventListener('pointerdown', (event) => {
    ensureAudio(audio);
    pickRing(event.clientX, event.clientY);
    dragging = true;
    lastX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    rotateSelected(world, (event.clientX - lastX) * 0.006);
    lastX = event.clientX;
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { ensureAudio(audio); rotateSelected(world, -0.06); }
    else if (event.key === 'ArrowRight') { ensureAudio(audio); rotateSelected(world, 0.06); }
    else if (event.key >= '1' && event.key <= String(world.rings.length)) {
      world.selected = Number(event.key) - 1;
    } else if (event.key === 'r' || event.key === 'R') onRestart();
  });
}
