import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import usePopover from '../hooks/usePopover.js';

/**
 * Custom dropdown (replaces <select>). The popup is portalled to <body> so the header can't clip it.
 * Mouse: never takes focus. Keyboard: Enter opens, arrows move, Enter picks, Esc closes.
 *
 * Plain list:  options = [[value, text, tag?], ...]
 * Sections:    sections = [{ key, label, options, limit?, more?, less?, empty?, footer?: { label, onClick } }]
 *   `limit` shows only the first N options plus a "Show more" button; expanding turns the list into a compact scroll area.
 */
export default function Dropdown({ value, options, sections, onChange, label, className = '' }) {
  const { open, setOpen, pos, btn, pop, show } = usePopover();
  const [exp, setExp] = useState({});
  const groups = sections || [{ key: '_', options }];
  const all = groups.flatMap((g) => g.options);
  const cur = all.find(([v]) => String(v) === String(value)) || all[0] || ['', '—'];

  const openIt = (byKey) => {
    // a selected item hidden behind "Show more" must be visible
    setExp(Object.fromEntries(groups.filter((g) => g.limit && g.options.findIndex(([v]) => String(v) === String(value)) >= g.limit).map((g) => [g.key, true])));
    show(sections ? 300 : 190);
    if (byKey) setTimeout(() => { const l = pop.current; if (l) (l.querySelector('[aria-selected="true"]') || l.querySelector('button')).focus(); }, 0);
  };
  const pick = (v) => { setOpen(false); onChange(v); if (btn.current) btn.current.blur(); };
  const onListKey = (e) => {
    const items = [...pop.current.querySelectorAll('button')], i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    else if (e.key === 'Tab') { setOpen(false); if (btn.current) btn.current.blur(); }
  };
  const opt = ([v, text, tag]) => (
    <button type="button" role="option" key={v} aria-selected={String(v) === String(value)} className={String(v) === String(value) ? 'sel' : ''}
      onMouseDown={(e) => e.preventDefault()} onClick={() => pick(v)}>
      <span className="tick">{String(v) === String(value) ? '■' : ''}</span><span className="ot">{text}</span>{tag && <small className="otag">{tag}</small>}
    </button>
  );

  return (
    <>
      <button type="button" ref={btn} className={'dd ' + className + (open ? ' open' : '')} aria-haspopup="listbox" aria-expanded={open} aria-label={label}
        onMouseDown={(e) => e.preventDefault()} onClick={(e) => (open ? setOpen(false) : openIt(e.detail === 0))}>
        <span className="dd-v">{cur[1]}</span><i className="caret" aria-hidden="true" />
      </button>
      {open && createPortal(
        <div className="dd-pop" role="listbox" aria-label={label} ref={pop} data-nokeys="" onKeyDown={onListKey} style={{ left: pos.l, top: pos.t, minWidth: pos.w }}>
          {groups.map((g) => {
            const limited = g.limit && g.options.length > g.limit, open2 = !!exp[g.key];
            const shown = limited && !open2 ? g.options.slice(0, g.limit) : g.options;
            return (
              <div className="dd-g" key={g.key} data-section={g.key}>
                {g.label && <div className="dd-h" role="presentation">{g.label}</div>}
                {!g.options.length && g.empty && <div className="dd-empty">{g.empty}</div>}
                {limited && open2 ? <div className="dd-scroll">{shown.map(opt)}</div> : shown.map(opt)}
                {limited && (
                  <button type="button" className="dd-more" aria-expanded={open2} onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setExp((x) => ({ ...x, [g.key]: !open2 }))}>{open2 ? g.less : g.more}</button>
                )}
                {g.footer && <button type="button" className="dd-act" onMouseDown={(e) => e.preventDefault()} onClick={() => { setOpen(false); g.footer.onClick(); }}>{g.footer.label}</button>}
              </div>
            );
          })}
        </div>, document.body)}
    </>
  );
}
