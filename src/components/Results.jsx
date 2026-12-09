import React from 'react';
import { fmt } from '../lib/stats.js';
import { useT } from '../lib/i18n.jsx';

export default function Results({ r, target, lang, canNew, onRetry, onNew }) {
  const t = useT();
  const pass = r.net >= target;
  const cells = [[r.gross, 'res.gross'], [r.acc + '%', 'res.acc'], [r.mistakes, 'res.mist'], [r.uncorrected, 'res.unc'], [fmt(r.elapsed), 'res.time']];
  return (
    <section className="card res" data-t={t('w.result')}>
      <div className="rhead">
        <div>
          <div className={'verdict ' + (pass ? 'pass' : 'fail')}>{pass ? t('res.pass') : t('res.fail')}</div>
          <p className="muted">{t('res.sub', { lang: t('name.' + lang), target })}</p>
        </div>
        <div className="bignet"><b>{r.net}</b><span>{t('res.net')}</span></div>
      </div>
      <p className={'note ' + (r.completed ? 'ok' : 'no')}>{r.completed ? t('res.counted') : t('res.notcounted')}</p>
      <div className="grid">{cells.map(([v, k]) => <div key={k}><b>{v}</b><span>{t(k)}</span></div>)}</div>
      <div className="actions">
        <button type="button" className="btn" onClick={onRetry}>{t('res.retry')}</button>
        {canNew && <button type="button" className="btn ghost" onClick={onNew}>{t('res.new')}</button>}
      </div>
    </section>
  );
}
