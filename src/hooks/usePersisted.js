import { useEffect, useState } from 'react';

/** useState that survives reloads (localStorage). Object defaults are merged so new settings keys keep working. */
export default function usePersisted(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = typeof localStorage !== 'undefined' && localStorage.getItem(key);
      if (!raw) return initial;
      const parsed = JSON.parse(raw);
      return Array.isArray(initial) ? (Array.isArray(parsed) ? parsed : initial) : { ...initial, ...parsed };
    } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } }, [key, value]);
  return [value, setValue];
}
