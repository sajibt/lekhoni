import React from 'react';
import { BIJOY, QWERTY, ROWS } from '../lib/layouts.js';

const MARK = /^[\u0981-\u0983\u09BC-\u09CD\u09D7]/;
const lab = (ch) => (MARK.test(ch) ? '\u25CC' + ch : ch);

/** On-screen keyboard. layout = 'bijoy' (Bangla) or 'qwerty' (English). hint = {code, shift} of the next key. */
export default function Keyboard({ layout, hint, heat }) {
  const map = layout === 'bijoy' ? BIJOY : QWERTY;
  return (
    <div className="kbw" aria-hidden="true">
      <div className="kb">
        {ROWS.map((row, i) => (
          <div className="kr" key={i}>
            {row.map((code) => {
              const shiftKey = code.startsWith('Shift');
              const on = hint && (hint.code === code || (shiftKey && hint.shift));
              if (shiftKey) return <div key={code} className={'k sh' + (on ? ' on' : '')}>⇧</div>;
              const [n, s] = map[code];
              const letter = layout === 'qwerty' && code.startsWith('Key');
              return (
                <div key={code} className={'k' + (on ? ' on' : '') + (heat && heat[code] ? ' heat' : '')} style={heat && heat[code] ? { '--heat': heat[code] } : undefined}>
                  {!letter && <i>{lab(s)}</i>}
                  <b>{letter ? s : lab(n)}</b>
                </div>
              );
            })}
          </div>
        ))}
        <div className="kr"><div className={'k sp' + (hint && hint.code === 'Space' ? ' on' : '')} /></div>
      </div>
    </div>
  );
}
