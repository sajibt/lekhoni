import React, { useState } from 'react';
import { useT } from '../lib/i18n.jsx';
import { detectLang } from '../lib/text.js';

/** Paste box (+ optional title + "Save to list") and the saved-passages list. */
export default function CustomPanel({ initial, saved, stats, onApply, onSave, onDelete, onCancel, canCancel }) {
  const t = useT();
  const [v, setV] = useState(initial);
  const [title, setTitle] = useState('');
  const [flash, setFlash] = useState(false);
  const [sure, setSure] = useState(null);
  const blur = () => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); };
  const save = () => { onSave(title, v); setFlash(true); setTitle(''); setTimeout(() => setFlash(false), 1800); blur(); };

  return (
    <div className="cgrid">
      <section className="card custom" data-t={t('w.custom')}>
        <label htmlFor="ct" className="muted">{t('c.label')}</label>
        <textarea id="ct" value={v} onChange={(e) => setV(e.target.value)} spellCheck={false} placeholder={t('c.ph')} />
        <div className="actions">
          <input className="ttl" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('c.title')} aria-label={t('c.title')} maxLength={60} />
          <button type="button" className="btn" onClick={() => { onApply(v, null); blur(); }} disabled={!v.trim()}>{t('c.apply')}</button>
          <button type="button" className="btn ghost" onClick={save} disabled={!v.trim()}>{flash ? t('c.saved') : t('c.save')}</button>
          {canCancel && <button type="button" className="btn ghost" onClick={onCancel}>{t('c.cancel')}</button>}
        </div>
      </section>

      <section className="card saved" data-t={t('w.saved')}>
        <div className="muted">{t('c.list', { n: saved.length })}</div>
        {!saved.length && <p className="empty">{t('c.nolist')}</p>}
        {saved.map((s) => {
          const st = stats[s.id];
          return (
            <div className="sv" key={s.id}>
              <div className="sv-main">
                <b className="sv-t">{s.title}</b>
                <span className="sv-m">{t('name.' + detectLang(s.text))} · {t('c.chars', { n: s.text.length })}{st ? ' · ' + t('c.best', { w: st.best }) + ' · ' + t('c.runs', { n: st.runs }) : ''}</span>
              </div>
              <button type="button" className="btn sm" onClick={() => { onApply(s.text, s.id); blur(); }}>{t('c.practice')} ▶</button>
              {sure === s.id
                ? <button type="button" className="btn sm danger" onClick={() => { onDelete(s.id); setSure(null); }}>{t('c.sure')}</button>
                : <button type="button" className="btn sm ghost" onClick={() => setSure(s.id)} aria-label={t('c.delete')}>✕</button>}
            </div>
          );
        })}
      </section>
    </div>
  );
}
