import { useEffect, useRef, useState } from 'react';
import usePersisted from './usePersisted.js';
import { unlockedNow } from '../lib/achievements.js';

/**
 * Unlocks achievements whenever the underlying data changes and saves them (`bt-ach-v7`: { id: timestamp }).
 * The first evaluation after the app opens unlocks silently (retroactive); later unlocks raise a toast.
 */
export default function useAchievements(ctx) {
  const [have, setHave] = usePersisted('bt-ach-v7', {});
  const [toasts, setToasts] = useState([]);
  const ready = useRef(false);
  useEffect(() => {
    const fresh = unlockedNow(ctx, have);
    if (fresh.length) {
      const ts = Date.now();
      setHave((h) => { const n = { ...h }; fresh.forEach((a) => { n[a.id] = n[a.id] || ts; }); return n; });
      if (ready.current) {
        setToasts((t) => [...t, ...fresh.map((a) => ({ id: a.id + ts, a }))]);
        fresh.forEach((a) => setTimeout(() => setToasts((t) => t.filter((x) => x.id !== a.id + ts)), 6500));
      }
    }
    ready.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.totals, ctx.days, ctx.hist, ctx.exams]);
  return { have, toasts, dismiss: (id) => setToasts((t) => t.filter((x) => x.id !== id)) };
}
