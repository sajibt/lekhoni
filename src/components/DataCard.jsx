import React, { useRef, useState } from 'react';
import { makeBackup, parseBackup, applyBackup, resetAll, download, historyCsv } from '../lib/backup.js';
import { useT } from '../lib/i18n.jsx';

/** Data page: backup / restore (JSON), history CSV, reset everything. All data lives only in this browser. */
export default function DataCard({ hist, savedCount, dayCount, beforeExport, onChanged }) {
  const t = useT();
  const file = useRef(null);
  const [msg, setMsg] = useState(null);
  const [sure, setSure] = useState(false);
  const readFile = (f) => (f.text ? f.text() : new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsText(f); }));
  const stamp = new Date().toISOString().slice(0, 10);
  const settle = () => new Promise((r) => setTimeout(r, 80));          // let pending progress reach storage first

  const exportJson = async () => { beforeExport(); await settle(); download(`lekhoni-backup-${stamp}.json`, JSON.stringify(makeBackup(), null, 2)); };
  const exportCsv = () => download(`lekhoni-history-${stamp}.csv`, historyCsv(hist), 'text/csv;charset=utf-8');
  const onFile = async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    try { applyBackup(parseBackup(await readFile(f))); setMsg({ ok: true, text: t('dt.ok') }); onChanged(); }
    catch { setMsg({ ok: false, text: t('dt.bad') }); }
  };
  return (
    <section className="card data" data-t={t('w.data')}>
      <p className="muted">{t('dt.info')}</p>
      <p className="found">{t('dt.stats', { t: hist.length, s: savedCount, d: dayCount })}</p>
      <div className="actions">
        <button type="button" className="btn" onClick={exportJson}>{t('dt.export')}</button>
        <button type="button" className="btn ghost" onClick={() => file.current.click()}>{t('dt.import')}</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={onFile} aria-label={t('dt.import')} />
        <button type="button" className="btn ghost" onClick={exportCsv} disabled={!hist.length}>{t('dt.csv')}</button>
        <button type="button" className="btn ghost danger-o" onClick={() => (sure ? (resetAll(), setSure(false), onChanged()) : setSure(true))}>{sure ? t('dt.sure') : t('dt.reset')}</button>
      </div>
      {msg && <p className={'note ' + (msg.ok ? 'ok' : 'no')} role="status">{msg.text}</p>}
    </section>
  );
}
