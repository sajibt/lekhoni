export const fmt = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

/** Net WPM = correct chars / 5 / minutes. Gross = all typed chars / 5 / minutes. */
export function summarize({ typed, keys, total, wrong, elapsed }) {
  let ok = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === keys[i]) ok++;
  const el = Math.max(elapsed, 1), min = el / 60;
  return {
    net: +(ok / 5 / min).toFixed(1),
    gross: +(typed.length / 5 / min).toFixed(1),
    acc: total ? Math.round((100 * (total - wrong)) / total) : 100,
    mistakes: wrong,
    uncorrected: typed.length - ok,
    elapsed: Math.round(el),
    chars: typed.length,
  };
}

/** h/m/s for long durations: 3725 -> "1h 02m", 125 -> "2:05". */
export const fmtLong = (s) => (s >= 3600 ? Math.floor(s / 3600) + 'h ' + String(Math.floor((s % 3600) / 60)).padStart(2, '0') + 'm' : fmt(s));

/** Lifetime totals. Only FULLY FINISHED tests are added (see addTotals) - restarted or timed-out ones never are. */
export const EMPTY_TOTALS = { tests: 0, secs: 0, chars: 0, passed: 0, netSum: 0, accSum: 0, best: 0, bn: { n: 0, secs: 0, best: 0 }, en: { n: 0, secs: 0, best: 0 } };
export function addTotals(o, r, lang, passed) {
  const l = o[lang] || { n: 0, secs: 0, best: 0 };
  return {
    ...o, tests: o.tests + 1, secs: o.secs + r.elapsed, chars: o.chars + r.chars, passed: o.passed + (passed ? 1 : 0),
    netSum: o.netSum + r.net, accSum: o.accSum + r.acc, best: Math.max(o.best, r.net),
    [lang]: { n: l.n + 1, secs: l.secs + r.elapsed, best: Math.max(l.best || 0, r.net) },
  };
}
