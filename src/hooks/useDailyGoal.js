import { useCallback, useEffect, useRef, useState } from 'react';
import usePersisted from './usePersisted.js';
import { addActive, dateKey, gapMs } from '../lib/goal.js';

/**
 * Tracks ACTIVE typing time per local day and saves it (localStorage `bt-days-v6`).
 * Call `tick()` on every key press; time between two presses counts only if it is not an idle pause.
 * Pending time is flushed every 3 s, when the tab is hidden/closed and at local midnight.
 */
export default function useDailyGoal(goal) {
  const [days, setDays] = usePersisted('bt-days-v6', {});
  const [today, setToday] = useState(() => dateKey());
  const R = useRef({ last: 0, pending: 0, key: dateKey(), goal });
  R.current.goal = goal;

  const flush = useCallback(() => {
    const r = R.current;
    if (r.pending <= 0) return;
    const ms = r.pending, key = r.key, g = r.goal;
    r.pending = 0;
    setDays((d) => addActive(d, key, ms, g));
  }, [setDays]);

  const rollover = useCallback(() => {
    const k = dateKey(), r = R.current;
    if (k !== r.key) { flush(); r.key = k; r.last = 0; setToday(k); }     // local midnight: new day starts at 0
  }, [flush]);

  const tick = useCallback(() => {
    rollover();
    const r = R.current, now = performance.now();
    r.pending += gapMs(r.last, now);
    r.last = now;
  }, [rollover]);

  useEffect(() => {
    const id = setInterval(() => { flush(); rollover(); }, 3000);
    const onHide = () => { if (document.hidden) flush(); };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onHide);
    return () => { clearInterval(id); window.removeEventListener('pagehide', flush); document.removeEventListener('visibilitychange', onHide); flush(); };
  }, [flush, rollover]);

  const todayMs = ((days[today] && days[today].ms) || 0) + (R.current.key === today ? R.current.pending : 0);
  return { days, today, todayMs, tick, flush };
}
