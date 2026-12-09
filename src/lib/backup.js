// Backup / restore of everything the app stores in this browser (all localStorage keys starting with "bt-").
const keys = () => Object.keys(localStorage).filter((k) => k.startsWith('bt-'));

export function makeBackup() {
  const data = {};
  keys().forEach((k) => { data[k] = localStorage.getItem(k); });
  return { app: 'lekhoni', version: 1, exportedAt: new Date().toISOString(), data };
}
export function parseBackup(text) {
  const o = JSON.parse(text);
  if (!o || o.app !== 'lekhoni' || !o.data || typeof o.data !== 'object') throw new Error('not a Lekhoni backup');
  for (const [k, v] of Object.entries(o.data)) { if (!k.startsWith('bt-') || typeof v !== 'string') throw new Error('bad entry ' + k); JSON.parse(v); }
  return o;
}
export function applyBackup(o) {
  keys().forEach((k) => localStorage.removeItem(k));
  Object.entries(o.data).forEach(([k, v]) => localStorage.setItem(k, v));
}
export const resetAll = () => keys().forEach((k) => localStorage.removeItem(k));

export function download(name, text, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

const q = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
export function historyCsv(hist) {
  const head = ['date', 'time', 'language', 'mode', 'text', 'net_wpm', 'gross_wpm', 'accuracy_pct', 'mistakes', 'uncorrected', 'seconds', 'finished', 'passed'];
  const rows = hist.map((h) => {
    const d = new Date(h.ts || 0), p = (n) => String(n).padStart(2, '0');
    return [d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()), p(d.getHours()) + ':' + p(d.getMinutes()), h.tl, h.mode, q(h.title), h.net, h.gross, h.acc, h.mistakes, h.uncorrected, h.elapsed, h.completed === false ? 'no' : 'yes', h.pass ? 'yes' : 'no'].join(',');
  });
  return '\ufeff' + [head.join(','), ...rows].join('\n');      // BOM so Excel reads Bangla titles correctly
}
