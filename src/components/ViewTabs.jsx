import React from 'react';
import { useT } from '../lib/i18n.jsx';

const VIEWS = ['type', 'insights', 'awards', 'data', 'guide'];
/** Page navigation: Type (the test) · Insights (charts, weak keys) · Awards (streak, achievements) · Data (backup) · Guide (typing rules). */
export default function ViewTabs({ view, onChange }) {
  const t = useT();
  return (
    <nav className="vtabs" aria-label="Pages">
      {VIEWS.map((v) => (
        <button key={v} type="button" className={v === view ? 'on' : ''} aria-current={v === view ? 'page' : undefined}
          onMouseDown={(e) => e.preventDefault()} onClick={() => onChange(v)}>{t('v.' + v)}</button>
      ))}
    </nav>
  );
}
