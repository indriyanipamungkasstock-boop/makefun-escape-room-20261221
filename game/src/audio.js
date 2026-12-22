// All sound is synthesized with the Web Audio API — no audio files, no
// network. A tiny synth: clicks, thunks, chimes and a low door groan.

let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (audioCtx) return audioCtx;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, durMs, type = 'sine', gain = 0.08, whenMs = 0, slideTo = 0) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const t0 = ctx.currentTime + whenMs / 1000;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + durMs / 1000);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + durMs / 1000 + 0.05);
}

export function clickSound() {
  tone(620, 55, 'triangle', 0.07);
}

export function pickupSound() {
  tone(523, 110, 'sine', 0.09);
  tone(784, 160, 'sine', 0.09, 90);
}

export function unlockSound() {
  tone(392, 120, 'triangle', 0.09);
  tone(523, 120, 'triangle', 0.09, 110);
  tone(659, 220, 'triangle', 0.1, 220);
}

export function errorSound() {
  tone(160, 140, 'square', 0.05, 0, 110);
}

export function dialSound() {
  tone(880, 40, 'square', 0.04);
  tone(660, 40, 'square', 0.04, 45);
}

export function tickSound() {
  tone(1046, 45, 'sine', 0.05);
}

export function doorSound() {
  tone(90, 700, 'sawtooth', 0.06, 0, 55);
  tone(180, 500, 'triangle', 0.05, 120);
}

export function winSound() {
  const notes = [523, 659, 784, 1046, 1318];
  notes.forEach((n, i) => tone(n, 260, 'sine', 0.09, i * 130));
}
