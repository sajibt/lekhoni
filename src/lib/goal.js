// Daily goal maths (pure functions – easy to test).
export const GOAL_PRESETS = [5, 10, 15, 20, 30, 45, 60];
export const IDLE_MS = 5000;   // a pause longer than this between two key presses is idle time and is NOT counted

/** Local calendar day, e.g. "2026-12-07". The day rolls over at local midnight. */
export const dateKey = (d = new Date()) =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

/** Active time contributed by a key press: the gap since the previous press, unless it was an idle pause. */
export const gapMs = (prev, now) => (prev && now > prev && now - prev <= IDLE_MS ? now - prev : 0);

/** Add active milliseconds to a day. The goal in force is stored with the day, so older days keep THEIR goal. */
export const addActive = (days, key, ms, goal) => {
  const o = days[key] || { ms: 0, goal: 0 };
  return { ...days, [key]: { ms: o.ms + ms, goal } };
};

export const fmtMin = (ms) => String(Math.round((ms / 60000) * 10) / 10);

export function progress(ms, goalMin) {
  const goalMs = goalMin * 60000;
  return { goalMs, pct: goalMs ? Math.min(100, Math.floor((100 * ms) / goalMs)) : 0, leftMs: Math.max(0, goalMs - ms), reached: goalMs > 0 && ms >= goalMs };
}

/** Records of days before `today`, newest first. */
export const previousDays = (days, today, n = 14) =>
  Object.keys(days).filter((k) => k < today).sort().reverse().slice(0, n).map((k) => ({ key: k, ...days[k] }));

export const STREAK_MS = 60000;   // a "practice day" = at least 1 minute of active typing
const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dateKey(new Date(y, m - 1, d + n)); };

/** Practice streak. Today not yet practised? The streak continues from yesterday (it is only lost after a missed day). */
export function streaks(days, today) {
  const ok = (k) => ((days[k] && days[k].ms) || 0) >= STREAK_MS;
  let current = 0, k = ok(today) ? today : addDays(today, -1);
  while (ok(k)) { current++; k = addDays(k, -1); }
  let longest = 0, run = 0, prev = null;
  for (const key of Object.keys(days).filter(ok).sort()) { run = prev && addDays(prev, 1) === key ? run + 1 : 1; longest = Math.max(longest, run); prev = key; }
  return { current, longest, todayDone: ok(today) };
}
/** Last n calendar days ending today (oldest first) with the minutes practised. */
export const lastDays = (days, today, n = 14) =>
  Array.from({ length: n }, (_, i) => { const key = addDays(today, i - (n - 1)); const o = days[key] || { ms: 0, goal: 0 }; return { key, ms: o.ms, goal: o.goal }; });
