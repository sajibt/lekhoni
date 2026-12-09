import React from 'react';
import { EXAM_SECS } from '../lib/exam.js';
import { Seg } from './ui.jsx';
import { fmt } from '../lib/stats.js';
import { useT } from '../lib/i18n.jsx';

/** Mock exam set-up: duration, pass WPM, minimum accuracy, strict mode, candidate name + list of past exams. */
export default function ExamPanel({ cfg, up, exams, lang }) {
  const t = useT();
  const ex = cfg.exam, set = (p) => up({ exam: { ...ex, ...p } });
  const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(+v) || lo));
  return (
    <section className="card exam" data-t={t('w.exam')}>
      <div className="wrow"><span className="wl">{t('ex.dur')}</span>
        <div className="chips">{EXAM_SECS.map((s) => (
          <button key={s} type="button" className={'chip' + (ex.secs === s ? ' on' : '')} aria-pressed={ex.secs === s} onMouseDown={(e) => e.preventDefault()} onClick={() => set({ secs: s })}>{t('ex.min', { n: s / 60 })}</button>
        ))}</div>
      </div>
      <div className="wrow">
        <label className="tw"><span className="wl">{t('ex.wpm')}</span>
          <input type="number" min="1" max="150" value={cfg.tw[lang]} onChange={(e) => up({ tw: { ...cfg.tw, [lang]: num(e.target.value, 1, 150) } })} onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }} /></label>
        <label className="tw"><span className="wl">{t('ex.acc')}</span>
          <input type="number" min="50" max="100" value={ex.acc} onChange={(e) => set({ acc: num(e.target.value, 50, 100) })} onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }} /></label>
      </div>
      <div className="wrow"><span className="wl">{t('ex.strict')}</span>
        <Seg label={t('ex.strict')} value={ex.strict ? 'on' : 'off'} onChange={(v) => set({ strict: v === 'on' })} options={[['on', t('set.on')], ['off', t('set.off')]]} /></div>
      <div className="wrow"><label className="tw grow"><span className="wl">{t('ex.name')}</span>
        <input className="ttl" type="text" maxLength={50} value={ex.name} onChange={(e) => set({ name: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }} /></label></div>
      <p className="muted">{t('ex.rules')}</p>
      <p className="found">{t('ex.start')}</p>

      <div className="prevh">{t('ex.past')}</div>
      {!exams.length ? <p className="empty">{t('ex.none')}</p> : (
        <div className="tblw"><div className="etbl">
          {exams.slice(0, 5).map((e) => (
            <div className="tr" key={e.ts}>
              <span>{new Date(e.ts).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
              <span>{t('name.' + e.lang)} · {fmt(e.secs)}</span><b>{e.net} WPM</b><span>{e.acc}%</span>
              <span className={e.pass ? 'pass' : 'fail'}>{e.pass ? t('ex.pass') : t('ex.fail')}</span>
            </div>
          ))}
        </div></div>
      )}
    </section>
  );
}
