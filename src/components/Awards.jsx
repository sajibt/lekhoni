import React from 'react';
import { ACH } from '../lib/achievements.js';
import { lastDays, STREAK_MS } from '../lib/goal.js';
import { GoalBar } from './DailyGoal.jsx';
import { useT } from '../lib/i18n.jsx';

const date = (ts) => new Date(ts).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

/** Awards page: practice streak + achievement badges. */
export default function Awards({ have, streak, days, today, lang }) {
  const t = useT();
  const n = ACH.filter((a) => have[a.id]).length;
  return (
    <>
      <section className="card streak" data-t={t('w.streak')}>
        <div className="dgrow"><div><b>{streak.current}</b><span>{t('st.cur')}</span></div><div><b>{streak.longest}</b><span>{t('st.long')}</span></div></div>
        <div className="dots" aria-hidden="true">
          {lastDays(days, today, 14).map((d) => <i key={d.key} className={d.ms >= STREAK_MS ? 'on' : ''} title={d.key} />)}
        </div>
        <p className={'note ' + (streak.todayDone ? 'ok' : '')}>{streak.todayDone ? t('st.done') : t('st.todo')}</p>
        <p className="muted">{t('st.rule')}</p>
      </section>
      <section className="card awards" data-t={t('w.awards')}>
        <p className="muted">{t('aw.count', { n, m: ACH.length })}</p>
        <GoalBar pct={Math.round((100 * n) / ACH.length)} reached={n === ACH.length} />
        <div className="badges">
          {ACH.map((a) => (
            <div key={a.id} className={'badge' + (have[a.id] ? ' on' : '')}>
              <i aria-hidden="true">{a.icon}</i>
              <b>{a.n[lang]}</b>
              <span>{a.d[lang]}</span>
              <em>{have[a.id] ? t('aw.on', { d: date(have[a.id]) }) : t('aw.locked')}</em>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

/** Toast stack for new achievements. */
export function Toasts({ items, lang, onClose }) {
  const t = useT();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {items.map((x) => (
        <div className="toast" key={x.id}>
          <i aria-hidden="true">{x.a.icon}</i>
          <div><span>{t('aw.toast')}</span><b>{x.a.n[lang]}</b><small>{x.a.d[lang]}</small></div>
          <button type="button" aria-label="Close" onClick={() => onClose(x.id)}>✕</button>
        </div>
      ))}
    </div>
  );
}
