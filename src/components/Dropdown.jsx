import React from 'react';
import { createPortal } from 'react-dom';
import usePopover from '../hooks/usePopover.js';

/**
 * Custom dropdown (replaces <select>). Popup is portalled to <body> so the header can't clip it.
 * Mouse: never takes focus. Keyboard: Enter opens, arrows move, Enter picks, Esc closes.
 */
export default function Dropdown({ value, options, onChange, label, className = '' }) {
  const { open, setOpen, pos, btn, pop, show } = usePopover();
  const cur = options.find(([v]) => String(v) === String(value)) || options[0];

  const openIt = (byKey) => {
    show(190);
    if (byKey) setTimeout(() => { const l = pop.current; if (l) (l.querySelector('[aria-selected="true"]') || l.querySelector('button')).focus(); }, 0);
  };
  const pick = (v) => { setOpen(false); onChange(v); if (btn.current) btn.current.blur(); };
  const onListKey = (e) => {
    const items = [...pop.current.querySelectorAll('button')], i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    else if (e.key === 'Tab') { setOpen(false); if (btn.current) btn.current.blur(); }
  };

  return (
    <>
      <button type="button" ref={btn} className={'dd ' + className + (open ? ' open' : '')} aria-haspopup="listbox" aria-expanded={open} aria-label={label}
        onMouseDown={(e) => e.preventDefault()} onClick={(e) => (open ? setOpen(false) : openIt(e.detail === 0))}>
        <span className="dd-v">{cur[1]}</span><i className="caret" aria-hidden="true" />
      </button>
      {open && createPortal(
        <div className="dd-pop" role="listbox" aria-label={label} ref={pop} data-nokeys="" onKeyDown={onListKey} style={{ left: pos.l, top: pos.t, minWidth: pos.w }}>
          {options.map(([v, text]) => (
            <button type="button" role="option" key={v} aria-selected={String(v) === String(value)} className={String(v) === String(value) ? 'sel' : ''}
              onMouseDown={(e) => e.preventDefault()} onClick={() => pick(v)}>
              <span className="tick">{String(v) === String(value) ? '■' : ''}</span>{text}
            </button>
          ))}
        </div>, document.body)}
    </>
  );
}
