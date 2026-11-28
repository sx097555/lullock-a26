// Lantern Wheel: a slow forest-firefly bedtime puzzle. One session, one puzzle:
// turn the rings, settle them, watch the wood grow darker and quieter,
// and close with a short breathing cue. No score, no timer, no fail state.
export const TITLE = 'Lantern Wheel';
export const TAGLINE = 'Turn the lantern wheel until every little lantern hangs above its moth.';
export const MECHANIC = 'lantern';
export const RING_COUNT = 3;
export const MARKS_PER_RING = [6, 8, 10];
export const TOLERANCE = 0.09;
export const PALETTE = {
  skyTop: '#2e1a2e', skyBot: '#100710', ring: '#8a5578',
  mark: '#ffc978', glow: '#ffb85e', text: '#f5e2ee', leaf: '#a06a90',
};
export const PAD_BASE = [92.5, 138.59];
export const BREATH = { inhale: 5, exhale: 7, cycles: 3 };
export const STEP = 1 / 60;
