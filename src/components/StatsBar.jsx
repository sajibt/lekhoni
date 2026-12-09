import React from 'react';
import { fmt } from '../lib/stats.js';
import { IconBtn } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';

export default function StatsBar({ secs, elapsed, wpm, acc, pct, onRestart }) {
  const t = useT();
  return (
    <>
      <div className="stats">
        <div><b>{secs ? fmt(secs - elapsed) : fmt(elapsed)}</b><span>{secs ? t('stat.left') : t('stat.time')}</span></div>
        <div><b className="hl">{wpm}</b><span>WPM</span></div>
        <div><b>{acc}%</b><span>{t('stat.acc')}</span></div>
        <div className="grow" />
        <IconBtn icon="restart" label={t('restart')} onClick={onRestart} />
      </div>
      <div className="prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct}><i style={{ width: pct + '%' }} /></div>
    </>
  );
}
