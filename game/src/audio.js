// Sound, made on the spot and nowhere else: two soft detuned tones through a
// low filter, no audio file, no network. The pad fades as the scene dims, and
// a settled ring answers with one quiet chime. Nothing starts until the
// player first touches the game, as browsers require.
import { PAD_BASE } from './config.js';

export function createAudio() {
  return { ctx: null, padGain: null, started: false };
}

export function ensureAudio(audio) {
  if (audio.started) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const padGain = ctx.createGain();
    padGain.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(padGain);
    padGain.connect(ctx.destination);
    for (const freq of PAD_BASE) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(filter);
      osc.start();
    }
    audio.ctx = ctx;
    audio.padGain = padGain;
    audio.started = true;
    ctx.resume();
  } catch {
    // No audio on this machine: the game stays silent and still plays.
  }
}

/** The pad's level follows the light: bright at the start, a whisper at the end. */
export function setAudioDim(audio, dim) {
  if (!audio.started || !audio.padGain) return;
  const target = 0.045 * (1 - dim * 0.85);
  audio.padGain.gain.setTargetAtTime(target, audio.ctx.currentTime, 0.8);
}

export function playChime(audio) {
  if (!audio.started) return;
  try {
    const ctx = audio.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(495, ctx.currentTime + 0.9);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.2);
  } catch {
    // A missed chime is fine; the ring still settles.
  }
}
