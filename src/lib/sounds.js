// Key sounds, synthesised live with the Web Audio API (no audio files, no recordings).
// Every profile is an original approximation built from oscillators + filtered noise.
let ctx = null, noise = null;

export const SOUNDS = ['off', 'soft', 'clicky', 'keybr', 'monkeytype', 'typewriter'];

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const n = Math.floor(ctx.sampleRate * 0.25), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    noise = buf;
  }
  if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
  return ctx;
}

const env = (g, t, a, peak, d) => {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
};
/** oscillator blip: f0 -> f1 (optional glide), optional lowpass */
function tone(c, t, { type = 'sine', f0, f1, a = 0.002, d = 0.05, v = 0.3, lp = 0 }) {
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + a + d);
  env(g, t, a, v, d);
  let out = o;
  if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); out = f; }
  out.connect(g); g.connect(c.destination);
  o.start(t); o.stop(t + a + d + 0.03);
}
/** filtered noise burst */
function hiss(c, t, { type = 'bandpass', f = 1000, q = 1, a = 0.001, d = 0.03, v = 0.3 }) {
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
  s.buffer = noise; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  env(g, t, a, v, d);
  s.connect(fl); fl.connect(g); g.connect(c.destination);
  s.start(t, Math.random() * 0.15); s.stop(t + a + d + 0.03);
}

const PROFILES = {
  // low mechanical "thock": dull noise + a low sine thump
  soft: (c, t, j) => { hiss(c, t, { type: 'lowpass', f: 520, d: 0.05, v: 0.5 }); tone(c, t, { f0: 175 * j, f1: 105, d: 0.09, v: 0.6 }); },
  // sharp switch click: two bright transients
  clicky: (c, t, j) => {
    hiss(c, t, { type: 'highpass', f: 3200, d: 0.016, v: 0.45 }); tone(c, t, { type: 'square', f0: 2900 * j, d: 0.01, v: 0.07 });
    hiss(c, t + 0.017, { type: 'highpass', f: 2200, d: 0.014, v: 0.25 }); tone(c, t + 0.017, { type: 'triangle', f0: 1500 * j, d: 0.02, v: 0.14 });
  },
  // very short tick
  keybr: (c, t, j) => { tone(c, t, { type: 'triangle', f0: 2100 * j, f1: 1600, a: 0.001, d: 0.016, v: 0.24 }); },
  // soft pop: a quick falling sine
  monkeytype: (c, t, j) => { tone(c, t, { f0: 600 * j, f1: 190, a: 0.003, d: 0.07, v: 0.5 }); hiss(c, t, { type: 'lowpass', f: 1400, d: 0.018, v: 0.1 }); },
  // clack: mid noise strike + heavy thud + faint metallic ping
  typewriter: (c, t, j) => {
    hiss(c, t, { f: 1500, q: 0.8, d: 0.045, v: 0.55 }); tone(c, t, { f0: 135 * j, f1: 92, d: 0.1, v: 0.5 });
    tone(c, t + 0.008, { type: 'triangle', f0: 2300 * j, a: 0.001, d: 0.13, v: 0.07 });
    hiss(c, t + 0.03, { f: 900, q: 1, d: 0.03, v: 0.18 });
  },
};

/** Error buzz: rich low sawtooth (fundamental ~90 Hz, far below every key sound's main pitch). */
function buzz(c, t) {
  tone(c, t, { type: 'sawtooth', f0: 92, f1: 66, a: 0.004, d: 0.14, v: 0.24, lp: 900 });
  tone(c, t, { type: 'square', f0: 46, f1: 33, a: 0.004, d: 0.14, v: 0.12, lp: 300 });
}

/** Play the sound for one key press. Never throws, never blocks typing. */
export function playKey(profile, correct = true) {
  if (!profile || profile === 'off' || !PROFILES[profile]) return;
  try {
    const c = audio();
    if (!c) return;
    const t = c.currentTime;
    if (correct) PROFILES[profile](c, t, 1 + (Math.random() - 0.5) * 0.08);   // tiny pitch jitter so repeats feel natural
    else buzz(c, t);
  } catch { /* audio is a nicety, never break typing */ }
}

/** Instant preview when a sound is picked (must run inside the click so the browser allows audio). */
export const previewSound = (profile) => playKey(profile, true);
export const previewError = (profile) => playKey(profile, false);
