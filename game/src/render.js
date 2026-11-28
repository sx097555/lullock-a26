// Painting: a dark wood at dusk, three turning rings, and a quiet panel on
// the right that says what to do. The light falls as rings settle; the
// breathing cue is one slow circle, growing and shrinking with the breath.
import { BREATH, MECHANIC, PALETTE, TITLE, TAGLINE } from './config.js';
import { breathAmount, breathWord, lockedCount } from './world.js';

export function ringCenter(w, h) {
  return { x: Math.round(w * 0.36), y: Math.round(h * 0.52) };
}

export function ringRadii(w, h) {
  const s = Math.min(w, h) / 480;
  return [64 * s, 104 * s, 144 * s];
}

function hashNoise(i, t) {
  return (Math.sin(i * 127.1 + t * 0.11) * 43758.5453) % 1;
}

function drawStars(ctx, w, h, time, dim) {
  for (let i = 0; i < 26; i += 1) {
    const x = ((i * 173.3) % w) + 12;
    const y = ((i * 97.7) % (h * 0.7)) + 10;
    const tw = 0.25 + 0.55 * Math.abs(hashNoise(i, time));
    ctx.globalAlpha = tw * (1 - dim * 0.85);
    ctx.fillStyle = '#ffeebb';
    ctx.beginPath();
    ctx.arc(x, y, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMark(ctx, mechanic, x, y, ang, aligned, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  if (mechanic === 'firefly-ring') {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, aligned ? 16 : 11);
    g.addColorStop(0, PALETTE.glow);
    g.addColorStop(1, 'rgba(255, 206, 107, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, aligned ? 16 : 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.arc(0, 0, aligned ? 3.6 : 2.6, 0, Math.PI * 2); ctx.fill();
  } else if (mechanic === 'tree-rings') {
    ctx.strokeStyle = aligned ? PALETTE.glow : PALETTE.mark;
    ctx.lineWidth = aligned ? 7 : 5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r, -0.32, 0.32); ctx.stroke();
  } else if (mechanic === 'light-patches') {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, aligned ? 22 : 16);
    g.addColorStop(0, 'rgba(255, 240, 176, 0.9)');
    g.addColorStop(1, 'rgba(255, 240, 176, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, aligned ? 22 : 16, 0, Math.PI * 2); ctx.fill();
  } else if (mechanic === 'dial') {
    ctx.strokeStyle = PALETTE.mark;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.stroke();
    ctx.fillStyle = aligned ? PALETTE.glow : PALETTE.mark;
    ctx.beginPath(); ctx.arc(0, 0, aligned ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (mechanic === 'canopy') {
    ctx.fillStyle = aligned ? PALETTE.glow : PALETTE.leaf;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.text;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (mechanic === 'lantern') {
    ctx.fillStyle = 'rgba(255, 184, 94, 0.25)';
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = aligned ? PALETTE.glow : PALETTE.mark;
    ctx.beginPath(); ctx.roundRect(-6, -9, 12, 18, 4); ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, Math.PI * 2); ctx.fill();
  } else if (mechanic === 'fern') {
    ctx.strokeStyle = aligned ? PALETTE.glow : PALETTE.mark;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(10, -8, 18, 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(10, 8, 18, -2);
    ctx.stroke();
  } else if (mechanic === 'dewdrop') {
    const g = ctx.createRadialGradient(0, -2, 0, 0, 0, 12);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, PALETTE.glow);
    g.addColorStop(1, 'rgba(191, 230, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(8, 2, 0, 8);
    ctx.quadraticCurveTo(-8, 2, 0, -10);
    ctx.fill();
  } else if (mechanic === 'owl') {
    ctx.strokeStyle = aligned ? PALETTE.glow : PALETTE.mark;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 9, -0.9, 0.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.stroke();
  } else {
    ctx.strokeStyle = aligned ? PALETTE.glow : PALETTE.mark;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, 8, -0.7, 0.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 13, -0.5, 0.5); ctx.stroke();
  }
  ctx.restore();
}

function drawCentre(ctx, mechanic, cx, cy, dim, time) {
  ctx.save();
  ctx.translate(cx, cy);
  if (mechanic === 'moonlit-canopy') {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
    g.addColorStop(0, '#fdfdff');
    g.addColorStop(1, 'rgba(232, 238, 255, 0.25)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
  } else if (mechanic === 'owls-grove') {
    const lid = 0.35 + dim * 0.55;
    for (const dx of [-16, 16]) {
      ctx.fillStyle = '#f5edd8';
      ctx.beginPath(); ctx.arc(dx, 0, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c1426';
      ctx.beginPath(); ctx.arc(dx, 2, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.skyBot;
      ctx.fillRect(dx - 14, -14, 28, 28 * lid);
    }
  } else if (mechanic === 'firefly-stream') {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 30);
    g.addColorStop(0, 'rgba(174, 242, 226, 0.7)');
    g.addColorStop(1, 'rgba(174, 242, 226, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.glow;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(0, 0, 8 + i * 7 + Math.sin(time * 0.7 + i) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (mechanic === 'tree-rings') {
    ctx.fillStyle = PALETTE.mark;
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.skyBot;
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.glow;
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(time * 0.8);
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawPanel(ctx, world, w, h) {
  const x = Math.round(w * 0.64);
  const settled = lockedCount(world);
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'left';
  ctx.font = '600 30px Georgia, serif';
  ctx.fillText(TITLE, x, 84);
  ctx.font = '16px Georgia, serif';
  ctx.globalAlpha = 0.85;
  wrapText(ctx, TAGLINE, x, 116, w - x - 36, 22);
  ctx.globalAlpha = 1;
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = PALETTE.mark;
  ctx.fillText('Drag to turn a ring  ·  ← → nudge it', x, 218);
  ctx.fillText('Click a ring to choose it  ·  1 2 3 pick a ring', x, 242);
  ctx.fillText('R to begin again', x, 266);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`${settled} of ${world.rings.length} rings settled`, x, 312);
  const barW = Math.min(300, w - x - 40);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(x, 326, barW, 6);
  ctx.fillStyle = PALETTE.glow;
  ctx.fillRect(x, 326, barW * world.progress, 6);
  ctx.font = '15px Georgia, serif';
  ctx.globalAlpha = 0.85;
  ctx.fillText(world.progress < 1 ? 'The wood grows darker and quieter…' : 'All settled. Breathe now.', x, 360);
  ctx.globalAlpha = 1;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawBreathe(ctx, world, w, h) {
  ctx.fillStyle = 'rgba(2, 6, 10, 0.72)';
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2 - 20;
  const r = 46 + 58 * breathAmount(world);
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, PALETTE.glow);
  g.addColorStop(1, 'rgba(255, 206, 107, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.text;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.font = '600 34px Georgia, serif';
  ctx.fillText(breathWord(world), cx, cy - r - 26);
  ctx.font = '17px Georgia, serif';
  ctx.globalAlpha = 0.9;
  ctx.fillText(`Slow breath ${world.breathCycle + 1} of ${BREATH.cycles}  ·  in ${BREATH.inhale}s, out ${BREATH.exhale}s`, cx, cy + r + 40);
  ctx.fillText('Let your shoulders drop. Nothing left to solve tonight.', cx, cy + r + 68);
  ctx.globalAlpha = 1;
}

function drawDone(ctx, w, h) {
  ctx.fillStyle = 'rgba(2, 6, 10, 0.82)';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#f2ead8';
  ctx.textAlign = 'center';
  ctx.font = '600 44px Georgia, serif';
  ctx.fillText('Sleep well.', w / 2, h / 2 - 12);
  ctx.font = '18px Georgia, serif';
  ctx.globalAlpha = 0.9;
  ctx.fillText('The forest is quiet now. Close your eyes.', w / 2, h / 2 + 30);
  ctx.fillText('Press R to wander again tomorrow.', w / 2, h / 2 + 60);
  ctx.globalAlpha = 1;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function draw(world, screen) {
    resize();
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dim = world.dim;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, PALETTE.skyTop);
    grad.addColorStop(1, PALETTE.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    drawStars(ctx, w, h, world.time, dim);
    const c = ringCenter(w, h);
    const radii = ringRadii(w, h);
    ctx.save();
    ctx.globalAlpha = 1 - dim * 0.55;
    ctx.fillStyle = PALETTE.leaf;
    for (let i = 0; i < 7; i += 1) {
      const lx = ((i * 211.7) % w) + 20;
      const ly = h - 18 - ((i * 37) % 40);
      ctx.beginPath();
      ctx.ellipse(lx, ly, 26, 10, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    for (let i = 0; i < world.rings.length; i += 1) {
      const ring = world.rings[i];
      const radius = radii[i];
      ctx.strokeStyle = PALETTE.ring;
      ctx.globalAlpha = ring.locked ? 0.95 : 0.55;
      ctx.lineWidth = i === world.selected ? 3.5 : 2;
      ctx.beginPath(); ctx.arc(c.x, c.y, radius, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      if (i === world.selected && world.phase === 'play') {
        ctx.strokeStyle = PALETTE.glow;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(c.x, c.y, radius + 9, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      for (let k = 0; k < ring.marks; k += 1) {
        const a = ring.angle + (k * Math.PI * 2) / ring.marks;
        const x = c.x + Math.cos(a) * radius;
        const y = c.y + Math.sin(a) * radius;
        drawMark(ctx, MECHANIC, x, y, a + Math.PI / 2, ring.locked, radius);
      }
    }
    drawCentre(ctx, MECHANIC, c.x, c.y, dim, world.time);
    ctx.fillStyle = '#000000';
    ctx.globalAlpha = dim * 0.62;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
    if (screen === 'breathe' || world.phase === 'breathe') drawBreathe(ctx, world, w, h);
    else if (screen === 'done' || world.phase === 'done') drawDone(ctx, w, h);
    else drawPanel(ctx, world, w, h);
  }
  return { draw };
}
