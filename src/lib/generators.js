// keybr-style random practice words.
const BN = {
  home: ['বকতদ', 'ািু'], top: ['ঙযডপটচজহগ', 'ািুে'], bot: ['রনসম', 'ািুে'],
  shift: ['ঘঝফঠছখথধভশষণল', 'াি'], all: ['কখগঘঙচছজঝটঠডঢণতথদধনপফবভমযরলশষসহ', 'ািীুূেৈ'],
};
const EN = { home: 'asdfghjkl', top: 'qwertyuiop', bot: 'zxcvbnm', shift: 'abcdefghijklmnopqrstuvwxyz', all: 'abcdefghijklmnopqrstuvwxyz' };
export const LEVELS = ['home', 'top', 'bot', 'shift', 'all', 'weak'];   // labels live in lib/i18n.jsx (lv.*)

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const rnd = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

export function makeDrill(lang, level, words = 90) {
  const out = [];
  for (let i = 0; i < words; i++) {
    let w = '';
    if (lang === 'bn') {
      const [c, v] = (BN[level] || BN.all).map((s) => Array.from(s));
      for (let j = rnd(1, 3); j > 0; j--) { w += pick(c); if (Math.random() < 0.7) w += pick(v); }
    } else {
      const c = Array.from(EN[level] || EN.all);
      for (let j = rnd(2, 5); j > 0; j--) w += pick(c);
      if (level === 'shift') w = w[0].toUpperCase() + w.slice(1);
    }
    out.push(w);
  }
  return out.join(' ');
}

const BN_CONS = /[\u0995-\u09B9\u09DC-\u09DF\u09CE]/, BN_SIGN = /[\u09BE-\u09CC\u09C3\u09D7]/;
/** Adaptive drill: pseudo-words built mostly from the user's weakest keys (falls back to all letters if none). */
export function makeWeakDrill(lang, weak, words = 90) {
  const ws = (weak || []).filter((c) => (lang === 'bn' ? BN_CONS.test(c) || BN_SIGN.test(c) : /^[a-z]$/i.test(c)));
  if (!ws.length) return makeDrill(lang, 'all', words);
  const out = [];
  for (let i = 0; i < words; i++) {
    let w = '';
    if (lang === 'bn') {
      const wc = ws.filter((c) => BN_CONS.test(c)), wv = ws.filter((c) => BN_SIGN.test(c));
      const allC = Array.from(BN.all[0]), allV = Array.from(BN.all[1]);
      for (let j = rnd(1, 3); j > 0; j--) {
        w += pick(wc.length && Math.random() < 0.75 ? wc : allC);
        if (Math.random() < 0.7) w += pick(wv.length && Math.random() < 0.55 ? wv : allV);
      }
    } else {
      const lw = ws.map((c) => c.toLowerCase()), all = Array.from(EN.all);
      for (let j = rnd(3, 6); j > 0; j--) w += pick(Math.random() < 0.65 ? lw : all);
    }
    out.push(w);
  }
  return out.join(' ');
}
