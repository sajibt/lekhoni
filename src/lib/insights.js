// Analytics helpers (pure): weak keys, heatmap, trends.
import { keyOf } from './layouts.js';

export const MIN_ATTEMPTS = 8;   // a key needs this many presses before it is judged

/** Rank keys by weakness = error rate (+ slowness relative to the median). stats = { char: {n, w, t, c} }. */
export function weakKeys(stats, top = 8) {
  const rows = Object.entries(stats || {})
    .filter(([ch, s]) => ch.trim() && s.n >= MIN_ATTEMPTS)
    .map(([ch, s]) => ({ ch, n: s.n, w: s.w, acc: Math.round(100 * (1 - s.w / s.n)), ms: s.c ? Math.round(s.t / s.c) : 0 }));
  const speeds = rows.map((r) => r.ms).filter(Boolean).sort((a, b) => a - b);
  const med = speeds.length ? speeds[Math.floor(speeds.length / 2)] : 0;
  rows.forEach((r) => { r.score = (r.w / r.n) * 100 + (med && r.ms ? Math.max(0, (r.ms - med) / med) * 20 : 0); });
  return rows.sort((a, b) => b.score - a.score).slice(0, top);
}

/** keyboard heatmap: physical key code -> 0..1 intensity (only keys with some weakness). */
export function heatMap(stats) {
  const all = weakKeys(stats, 999), max = Math.max(1, ...all.map((r) => r.score));
  const heat = {};
  for (const r of all) { const k = keyOf(r.ch); if (k && r.score > 0) heat[k.code] = Math.max(heat[k.code] || 0, Math.min(1, r.score / max)); }
  return heat;
}

const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
/** Chronological (oldest->newest) results of one language, last n. */
export const series = (hist, lang, n = 30) => hist.filter((h) => h.tl === lang).slice(0, n).reverse();
/** Average of the latest 10 vs the 10 before, plus best. */
export function trend(hist, lang) {
  const all = hist.filter((h) => h.tl === lang).map((h) => h.net);       // newest first
  const a = all.slice(0, 10), b = all.slice(10, 20);
  return { best: all.length ? Math.max(...all) : 0, avg: mean(a), prev: b.length ? mean(b) : null, delta: b.length ? mean(a) - mean(b) : null, n: all.length };
}
