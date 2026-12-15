// Tiny WebAudio synth: every sound is generated, no audio files ship with the game.
let ctx = null;
let muted = false;

function ensure() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + start;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
export function unlockAudio() { ensure(); }

export function sfxFound(combo = 0) {
  const base = 660 + Math.min(combo, 8) * 40;
  tone(base, 0, 0.16, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.14);
}
export function sfxWrong() { tone(160, 0, 0.22, 'sawtooth', 0.08); tone(120, 0.05, 0.2, 'sawtooth', 0.06); }
export function sfxHint() { tone(1180, 0, 0.12, 'triangle', 0.12); tone(1560, 0.08, 0.16, 'triangle', 0.1); }
export function sfxClick() { tone(520, 0, 0.07, 'triangle', 0.08); }
export function sfxWin() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.15)); }
export function sfxLose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.14, 0.28, 'triangle', 0.12)); }
export function sfxTick() { tone(980, 0, 0.05, 'square', 0.04); }
