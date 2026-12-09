import React, { useState } from 'react';
import { fmtLong } from '../lib/stats.js';
import { useT } from '../lib/i18n.jsx';

/** Lifetime totals. Counts ONLY fully finished tests (the engine reports `completed`). */
export default function Totals({ tot, onReset }) {
  const t = useT();
  const [sure, setSure] = useState(false);
  const n = tot.tests;
  const cells = n ? [
    [n, t('t.tests')],
    [fmtLong(tot.secs), t('t.time')],
    [tot.chars.toLocaleString('en-US'), t('t.chars'), t('t.words', { n: Math.round(tot.chars / 5).toLocaleString('en-US') })],
    [(tot.netSum / n).toFixed(1), t('t.avg')],
    [tot.best, t('t.best')],
    [Math.round(tot.accSum / n) + '%', t('t.acc')],
    [tot.passed + ' / ' + n, t('t.passed'), Math.round((100 * tot.passed) / n) + '%'],
    [tot.bn.n, t('t.bn'), fmtLong(tot.bn.secs)],
    [tot.en.n, t('t.en'), fmtLong(tot.en.secs)],
  ] : [];
  return (
    <section className="card totals" data-t={t('w.totals')}>
      <p className="muted">{t('t.note')}</p>
      {!n && <p className="empty">{t('t.empty')}</p>}
      {n > 0 && (
        <>
          <div className="sum tot">{cells.map(([v, l, sub]) => <div key={l}><b>{v}</b><span>{l}</span>{sub && <em>{sub}</em>}</div>)}</div>
          <button type="button" className="link" onClick={() => (sure ? (onReset(), setSure(false)) : setSure(true))}>{sure ? t('t.sure') : t('t.reset')}</button>
        </>
      )}
    </section>
  );
}
