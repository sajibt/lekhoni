import React, { useLayoutEffect, useRef } from 'react';

/** Renders the passage cluster-by-cluster (keeps Bangla conjunct shaping intact) and colours each by state. */
export default function TypingArea({ clusters, typed, status, empty }) {
  const box = useRef(null);
  useLayoutEffect(() => {
    const b = box.current, cur = b && b.querySelector('.cur');
    if (!cur) return;
    const lh = parseFloat(getComputedStyle(b).lineHeight) || 56;
    b.scrollTop = Math.max(0, cur.offsetTop - lh);
  }, [typed.length, clusters]);

  const n = typed.length;
  return (
    <div className={'tx' + (status === 'idle' ? ' idle' : '')} ref={box} >
      {empty ? <span className="c">{empty}</span> : clusters.map((c, i) => {
        const l = c.e.length;
        let cls = 'c';
        if (n >= c.a + l) cls += typed.substr(c.a, l) === c.e ? ' ok' : ' bad';
        else if (n > c.a && typed.substr(c.a) !== c.e.slice(0, n - c.a)) cls += ' bad';
        if (n >= c.a && n < c.a + l) cls += ' cur';
        return <span key={i} className={cls}>{c.d}</span>;
      })}
    </div>
  );
}
