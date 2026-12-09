import React from 'react';
import Logo from './Logo.jsx';
import { fmt } from '../lib/stats.js';
import { useT } from '../lib/i18n.jsx';

/** Printable exam report (use the Print button; "Save as PDF" in the print dialog). */
export default function ExamReport({ rec, onAgain }) {
  const t = useT();
  const rows = [
    [t('rp.net'), rec.net], [t('rp.gross'), rec.gross], [t('rp.acc'), rec.acc + '%'], [t('rp.words'), rec.words], [t('rp.cw'), rec.correct], [t('rp.ww'), rec.wrong], [t('rp.errs'), rec.mistakes],
  ];
  return (
    <section className="card exam-report" data-t={t('w.report')}>
      <div className="rp-head">
        <Logo size={44} />
        <div><b>লেখনী · Lekhoni</b><span>{t('w.exam')}</span></div>
        <div className={'verdict ' + (rec.pass ? 'pass' : 'fail')}>{rec.pass ? t('rp.pass') : t('rp.fail')}</div>
      </div>
      <dl className="rp-meta">
        <div><dt>{t('rp.cand')}</dt><dd>{rec.name || '—'}</dd></div>
        <div><dt>{t('rp.date')}</dt><dd>{new Date(rec.ts).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</dd></div>
        <div><dt>{t('rp.lang')}</dt><dd>{t('name.' + rec.lang)}</dd></div>
        <div><dt>{t('rp.dur')}</dt><dd>{fmt(rec.secs)}{rec.strict ? ' · ' + t('ex.strict') : ''}</dd></div>
      </dl>
      <div className="grid">{rows.map(([l, v]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
      <table className="rp-req"><thead><tr><th>{t('rp.req')}</th><th>{t('rp.net')} / {t('rp.acc')}</th><th /></tr></thead><tbody>
        <tr><td>{t('rp.reqwpm', { n: rec.passWpm })}</td><td>{rec.net}</td><td className={rec.wpmOk ? 'pass' : 'fail'}>{rec.wpmOk ? t('rp.met') : t('rp.notmet')}</td></tr>
        <tr><td>{t('rp.reqacc', { n: rec.minAcc })}</td><td>{rec.acc}%</td><td className={rec.accOk ? 'pass' : 'fail'}>{rec.accOk ? t('rp.met') : t('rp.notmet')}</td></tr>
      </tbody></table>
      <p className="muted">{t('rp.note')}</p>
      <div className="actions noprint">
        <button type="button" className="btn" onClick={() => window.print()}>{t('rp.print')}</button>
        <button type="button" className="btn ghost" onClick={onAgain}>{t('rp.again')}</button>
      </div>
    </section>
  );
}
