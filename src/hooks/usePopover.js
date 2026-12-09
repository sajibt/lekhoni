import { useEffect, useRef, useState } from 'react';

/**
 * Shared mechanics for popups (custom dropdowns, settings panel): fixed position under the trigger,
 * closes on outside click / Esc / scroll / resize, and pauses the typing engine while open (body[data-dd-open]).
 */
export default function usePopover() {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ l: 0, t: 0, w: 0 });
  const btn = useRef(null), pop = useRef(null);

  const show = (width = 190, alignRight = false) => {
    const r = btn.current.getBoundingClientRect(), W = Math.max(r.width, width);
    const l = Math.max(8, Math.min(alignRight ? r.right - W : r.left, window.innerWidth - W - 8));
    setPos({ l, t: r.bottom + 6, w: r.width });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return undefined;
    const close = () => setOpen(false);
    const inside = (e) => (pop.current && pop.current.contains(e.target)) || (btn.current && btn.current.contains(e.target));
    const down = (e) => { if (!inside(e)) close(); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    const scroll = (e) => { if (!(pop.current && pop.current.contains(e.target))) close(); };
    document.body.setAttribute('data-dd-open', '');
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', esc);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', scroll, true);
    return () => {
      document.body.removeAttribute('data-dd-open');
      document.removeEventListener('mousedown', down); document.removeEventListener('keydown', esc);
      window.removeEventListener('resize', close); window.removeEventListener('scroll', scroll, true);
    };
  }, [open]);

  return { open, setOpen, pos, btn, pop, show };
}
