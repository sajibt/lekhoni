import React from 'react';
import { fmt } from '../lib/stats.js';
import { useT } from '../lib/i18n.jsx';

const avg = (a, k) => (a.length ? a.reduce((s, x) => s + x[k], 0) / a.length : 0);
const when = (x) => (x.ts ? new Date(x.ts).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : x.d);

/** Last 10 tests: averages, a small bar trend and a table. */
export default function History({ items, onClear }) {
  const t = useT();
  const last = items.slice(0, 10);
  const n = last.length;
  const best = last.reduce((m, x) => Math.max(m, x.net), 0);
  const cards = n ? [
    [avg(last, 'net').toFixed(1), t('h.avg')], [avg(last, 'gross').toFixed(1), t('h.avgg')], [Math.round(avg(last, 'acc')) + '%', t('h.avga')],
    [avg(last, 'mistakes').toFixed(1), t('h.avgm')], [best, t('h.best')], [last.filter((x) => x.pass).length + ' / ' + n, t('h.passed')],
    [fmt(last.reduce((s, x) => s + x.elapsed, 0)), t('h.time')],
  ] : [];
  const trend = last.slice().reverse();
  return (
    <section className="card hist" data-t={t('w.hist')}>
      {!n && <p className="empty">{t('h.none')}</p>}
      {n > 0 && (
        <>
          <div className="sum">{cards.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
          <div className="muted">{t('h.trend')}</div>
          <div className="bars" aria-hidden="true">
            {trend.map((x, i) => <div key={i} className={'bar' + (x.pass ? ' p' : '')} title={x.net + ' WPM'} style={{ height: Math.max(6, (x.net / Math.max(best, 1)) * 100) + '%' }}><em>{Math.round(x.net)}</em></div>)}
          </div>
          <div className="tblw">
            <div className="tbl">
              <div className="tr th"><span>#</span><span>{t('h.date')}</span><span>{t('h.what')}</span><span>Net</span><span>Gross</span><span>{t('h.acc')}</span><span>{t('h.err')}</span><span>{t('h.t')}</span><span>{t('h.res')}</span></div>
              {last.map((x, i) => (
                <div className="tr" key={x.ts || i}>
                  <span>{i + 1}</span><span>{when(x)}</span>
                  <span className="wh">{x.title || t('src.' + (x.mode || 'sample'))} <small>{t('name.' + x.tl)}</small></span>
                  <b>{x.net}</b><span>{x.gross}</span><span>{x.acc}%</span><span>{x.mistakes}</span><span>{fmt(x.elapsed)}</span>
                  <span className={x.pass ? 'pass' : 'fail'}>{x.completed === false ? <small>{t('h.timeup')}</small> : x.pass ? t('h.pass') : '—'}</span>
                </div>
              ))}
            </div>
          </div>
          <button type="button" className="link" onClick={onClear}>{t('h.clear')}</button>
        </>
      )}
    </section>
  );
}
