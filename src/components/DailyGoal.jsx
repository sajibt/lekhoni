import React from 'react';
import { fmtMin, progress, previousDays } from '../lib/goal.js';
import { useT } from '../lib/i18n.jsx';

/** Monochrome progress bar: ink stripes while in progress, solid mustard + ✓ when the goal is reached. */
export function GoalBar({ pct, reached }) {
  return (
    <div className={'goalbar' + (reached ? ' full' : '')} role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct}>
      <i style={{ width: pct + '%' }} />
      <span>{reached ? '✓ ' : ''}{pct}%</span>
    </div>
  );
}

const Stat = ({ v, l }) => <div><b>{v}</b><span>{l}</span></div>;

/** Compact "today" strip shown on the Type page (only while a goal is set). */
export function DailyStrip({ ms, goal }) {
  const t = useT();
  const p = progress(ms, goal);
  return (
    <section className="card dg" data-t={t('w.goal')}>
      <div className="dgrow">
        <Stat v={goal} l={t('dg.goal')} /><Stat v={fmtMin(ms)} l={t('dg.done')} /><Stat v={fmtMin(p.leftMs)} l={t('dg.left')} /><Stat v={p.pct + '%'} l={t('dg.pct')} />
      </div>
      <GoalBar pct={p.pct} reached={p.reached} />
      {p.reached && <p className="dgdone">{t('dg.reached')}</p>}
    </section>
  );
}

const dayLabel = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' }); };

/** Stats section: today's practice + goal completion + previous days (each with the goal it had that day). */
export function DailyStats({ days, today, todayMs, goal }) {
  const t = useT();
  const p = progress(todayMs, goal);
  const prev = previousDays(days, today, 14);
  const met = (ms, g) => g > 0 && ms >= g * 60000;
  const goalDays = prev.filter((d) => met(d.ms, d.goal)).length + (p.reached ? 1 : 0);
  return (
    <section className="card dstats" data-t={t('w.daily')}>
      <div className="dgrow">
        <Stat v={fmtMin(todayMs)} l={t('dp.today') + ' (' + t('dp.min') + ')'} />
        {goal > 0 && <><Stat v={goal} l={t('dg.goal')} /><Stat v={fmtMin(p.leftMs)} l={t('dg.left')} /><Stat v={p.pct + '%'} l={t('dg.pct')} /></>}
        <Stat v={goalDays} l={t('dp.days')} />
      </div>
      {goal > 0 ? <GoalBar pct={p.pct} reached={p.reached} /> : <p className="muted">{t('dp.nogoal')}</p>}
      <p className="muted dgnote">{t('dg.note')}</p>

      <div className="muted prevh">{t('dp.prev')}</div>
      {!prev.length && <p className="empty">{t('dp.none')}</p>}
      {prev.length > 0 && (
        <div className="tblw"><div className="ptbl">
          <div className="tr th"><span>{t('dp.day')}</span><span>{t('dp.time')}</span><span>{t('dp.goal')}</span><span /><span>{t('dp.res')}</span></div>
          {prev.map((d) => {
            const pr = progress(d.ms, d.goal);
            return (
              <div className="tr" key={d.key}>
                <span>{dayLabel(d.key)}</span><b>{fmtMin(d.ms)} {t('dp.min')}</b><span>{d.goal > 0 ? d.goal + ' ' + t('dp.min') : '—'}</span>
                {d.goal > 0 ? <GoalBar pct={pr.pct} reached={pr.reached} /> : <span />}
                <span className={pr.reached ? 'pass' : ''}>{pr.reached ? '✓ ' + t('dp.met') : '—'}</span>
              </div>
            );
          })}
        </div></div>
      )}
    </section>
  );
}
