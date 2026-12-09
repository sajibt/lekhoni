import React, { useState } from 'react';
import { LineChart, BarChart } from './Charts.jsx';
import Keyboard from './Keyboard.jsx';
import { weakKeys, heatMap, series, trend } from '../lib/insights.js';
import { lastDays } from '../lib/goal.js';
import { isBn } from '../lib/text.js';
import { useT } from '../lib/i18n.jsx';

const MARK = /^[\u0981-\u0983\u09BC-\u09CD\u09D7]/;
const show = (ch) => (MARK.test(ch) ? '\u25CC' + ch : ch);

function WeakKeys({ stats, lang, onPractice, onReset }) {
  const t = useT();
  const [sure, setSure] = useState(false);
  const mine = Object.fromEntries(Object.entries(stats).filter(([ch]) => (lang === 'bn') === isBn(ch[0])));
  const rows = weakKeys(mine, 8).filter((r) => r.w > 0 || r.score > 0);
  return (
    <section className="card weak" data-t={t('w.weak')}>
      <p className="muted">{t('wk.intro')}</p>
      <Keyboard layout={lang === 'bn' ? 'bijoy' : 'qwerty'} heat={heatMap(mine)} />
      {!rows.length ? <p className="empty">{t('wk.none')}</p> : (
        <div className="tblw"><div className="wtbl">
          <div className="tr th"><span>{t('wk.key')}</span><span>{t('wk.acc')}</span><span>{t('wk.speed')}</span><span>{t('wk.n')}</span></div>
          {rows.map((r) => <div className="tr" key={r.ch}><b className="wkc">{show(r.ch)}</b><span>{r.acc}%</span><span>{r.ms || '—'}</span><span>{r.n}</span></div>)}
        </div></div>
      )}
      <div className="actions">
        <button type="button" className="btn" disabled={!rows.length} onClick={() => onPractice(rows.flatMap((r) => [...r.ch]))}>{t('wk.practice')} ▶</button>
        <button type="button" className="btn ghost sm" onClick={() => (sure ? (onReset(), setSure(false)) : setSure(true))}>{sure ? t('dt.sure') : t('wk.reset')}</button>
      </div>
    </section>
  );
}

/** Insights page: progress summary + charts (WPM, accuracy, 14-day practice) + weak keys heatmap & adaptive drill. */
export default function Insights({ hist, days, today, lang, target, streak, keyStats, onPractice, onResetKeys }) {
  const t = useT();
  const tr = trend(hist, lang), ser = series(hist, lang, 30);
  const delta = tr.delta == null ? t('in.na') : (tr.delta >= 0 ? '▲ +' : '▼ ') + tr.delta.toFixed(1);
  const cards = [[tr.best || 0, t('in.best')], [tr.n ? tr.avg.toFixed(1) : 0, t('in.avg10')], [delta, t('in.vs')], [tr.n, t('in.tests')], [streak.current, t('in.streak')]];
  return (
    <>
      <section className="card trend" data-t={t('w.trend')}>
        <p className="muted">{t('in.lang')} <b>{t('name.' + lang)}</b></p>
        <div className="sum">{cards.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
        {ser.length < 2 ? <p className="empty">{t('in.nodata')}</p> : (
          <div className="charts">
            <figure><figcaption>{t('in.wpm')}</figcaption><LineChart points={ser.map((h) => h.net)} target={target} label={t('in.wpm')} targetLabel={t('in.target')} /></figure>
            <figure><figcaption>{t('in.acc')}</figcaption><LineChart points={ser.map((h) => h.acc)} unit="%" label={t('in.acc')} /></figure>
          </div>
        )}
        <figure className="wide"><figcaption>{t('in.week')}</figcaption><BarChart days={lastDays(days, today, 14)} label={t('in.week')} /></figure>
      </section>
      <WeakKeys stats={keyStats} lang={lang} onPractice={onPractice} onReset={onResetKeys} />
    </>
  );
}
