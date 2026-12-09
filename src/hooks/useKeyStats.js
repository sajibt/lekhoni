import { useCallback, useEffect, useRef } from 'react';
import usePersisted from './usePersisted.js';

/**
 * Per-key analytics saved in `bt-keys-v7`: { "<expected key>": { n: presses, w: wrong presses, t: total ms of correct presses, c: samples } }.
 * `record` is called on every key press; data is merged into storage every 3 s, on tab hide/close and when the app unmounts.
 */
export default function useKeyStats() {
  const [stats, setStats] = usePersisted('bt-keys-v7', {});
  const pend = useRef({});
  const record = useCallback(({ exp, ok, ms }) => {
    const o = pend.current[exp] || (pend.current[exp] = { n: 0, w: 0, t: 0, c: 0 });
    o.n++;
    if (!ok) o.w++; else if (ms > 0 && ms <= 2000) { o.t += ms; o.c++; }       // pauses > 2 s are not "speed"
  }, []);
  const flush = useCallback(() => {
    const p = pend.current, ks = Object.keys(p);
    if (!ks.length) return;
    pend.current = {};
    setStats((s) => {
      const n = { ...s };
      for (const k of ks) { const a = n[k] || { n: 0, w: 0, t: 0, c: 0 }, b = p[k]; n[k] = { n: a.n + b.n, w: a.w + b.w, t: a.t + b.t, c: a.c + b.c }; }
      return n;
    });
  }, [setStats]);
  useEffect(() => {
    const id = setInterval(flush, 3000);
    window.addEventListener('pagehide', flush);
    return () => { clearInterval(id); window.removeEventListener('pagehide', flush); flush(); };
  }, [flush]);
  return { stats, record, flush, reset: () => { pend.current = {}; setStats({}); } };
}
