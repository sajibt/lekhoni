// Avro Phonetic input (Roman letters -> Bangla), following the behaviour of the official OmicronLab Avro library:
// patterns are tried in list order, the first one that matches wins, and a pattern may carry context rules
// (previous / next character is a vowel, consonant, punctuation, or an exact string). Data: src/data/avro-patterns.js (MPL 1.1).
import { AVRO } from '../data/avro-patterns.js';

const { patterns, vowel, consonant, casesensitive } = AVRO;
const isVowel = (c) => vowel.indexOf(c.toLowerCase()) >= 0;
const isConsonant = (c) => consonant.indexOf(c.toLowerCase()) >= 0;
const isPunct = (c) => !(isVowel(c) || isConsonant(c));
const isCase = (c) => casesensitive.indexOf(c.toLowerCase()) >= 0;      // letters where capital ≠ small (o i u d g j n r s t y z)
const exact = (v, s, a, b, neg) => (a >= 0 && b < s.length && s.substring(a, b) === v ? 1 : 0) ^ (neg ? 1 : 0);

/** Does `rule` hold for a pattern that matched s[start, end)? (every condition must be true) */
function holds(rule, s, start, end) {
  for (const m of rule.matches) {
    const neg = m.scope[0] === '!', scope = neg ? m.scope.slice(1) : m.scope, value = m.value || '', suffix = m.type === 'suffix';
    const at = suffix ? end : start - 1;
    let good;
    if (scope === 'punctuation') good = (at < 0 && !suffix) || (at >= s.length && suffix) || isPunct(s.charAt(at));
    else if (scope === 'vowel') good = ((at >= 0 && !suffix) || (at < s.length && suffix)) && isVowel(s.charAt(at));
    else if (scope === 'consonant') good = ((at >= 0 && !suffix) || (at < s.length && suffix)) && isConsonant(s.charAt(at));
    else if (scope === 'exact') good = !!exact(value, s, suffix ? end : start - value.length, suffix ? end + value.length : start, false);
    else good = true;
    if (!!good === neg) return false;
  }
  return true;
}

/** Official-style parse of ONE run of text (no caching). */
export function parse(input) {
  let s = '';
  for (const ch of input) s += isCase(ch) ? ch : ch.toLowerCase();
  let out = '';
  for (let cur = 0; cur < s.length; cur++) {
    let done = false;
    for (const p of patterns) {
      const end = cur + p.find.length;
      if (end > s.length || s.substring(cur, end) !== p.find) continue;
      let rep = p.replace;
      for (const r of p.rules || []) if (holds(r, s, cur, end)) { rep = r.replace; break; }
      out += rep; cur = end - 1; done = true; break;
    }
    if (!done) out += s.charAt(cur);
  }
  return out;
}

/** Roman keys can still change the LAST few Bangla characters (k→ক, kh→খ, kkh→ক্ষ), so a key counts as a mistake only when text before this window is wrong. */
export const SETTLE = 3;

const ZW = /[\u200c\u200d]/g;           // Avro emits ZWJ/ZWNJ in a few conjuncts; typing tests compare without them
const memo = new Map();
const word = (w) => { let o = memo.get(w); if (o === undefined) { o = parse(w).replace(ZW, ''); if (memo.size > 4000) memo.clear(); memo.set(w, o); } return o; };

/** Roman keystrokes -> Bangla text. Spaces end a word, so only the word being typed is re-parsed per key. */
export const avroConvert = (buffer) => buffer.split(' ').map(word).join(' ');

/* ------------------------------------------------------------------ reverse: Bangla -> a Roman spelling that Avro turns back into it */
const cands = new Map();                      // first Bangla char -> [[find, replace]] (best first)
{
  const seen = new Set();
  const add = (f, r) => { if (!r || seen.has(f + '\u0000' + r)) return; seen.add(f + '\u0000' + r); const k = r[0]; if (!cands.has(k)) cands.set(k, []); cands.get(k).push([f, r]); };
  for (const p of patterns) { add(p.find, p.replace); for (const r of p.rules || []) add(p.find, r.replace); }
  for (const l of cands.values()) l.sort((a, b) => b[1].length - a[1].length || a[0].length - b[0].length || (a[0] < b[0] ? -1 : 1));
}
const rev = new Map();
function search(target, pos, latin, justEmpty, budget) {
  if (--budget.n < 0) return null;
  if (pos >= target.length) return word(latin) === target ? latin : null;
  const tryNext = (next, np, empty) => {
    const out = word(next);
    if (!target.startsWith(out.slice(0, Math.max(0, out.length - 3)))) return null;          // the settled part must already match
    return search(target, np, next, empty, budget);
  };
  const ch = target[pos], list = (cands.get(ch) || []).filter(([, r]) => target.startsWith(r, pos));
  if (/[\x21-\x7e]/.test(ch) && !/[A-Za-z0-9]/.test(ch)) list.push([ch, ch]);                // ASCII punctuation passes through
  for (const [f, r] of list) { const x = tryNext(latin + f, pos + r.length, false); if (x) return x; }
  if (!justEmpty && pos > 0) for (const e of ['o', '`']) { const x = tryNext(latin + e, pos, true); if (x) return x; }   // silent separators
  return null;
}
/** A Roman spelling of one Bangla word (no spaces) that Avro converts back to exactly that word, or null. */
export function toAvroWord(w) {
  if (rev.has(w)) return rev.get(w);
  const r = search(w, 0, '', false, { n: 40000 });
  if (rev.size > 4000) rev.clear();
  rev.set(w, r); return r;
}
/** Whole text -> Roman keystrokes (words joined by spaces), or null if any word cannot be typed with Avro. */
export function toAvro(text) {
  const out = [];
  for (const w of text.split(' ')) { const r = toAvroWord(w); if (r == null) return null; out.push(r); }
  return out.join(' ');
}
export const avroSupported = (text) => toAvro(text) !== null;

/**
 * Typing hint: the Roman spelling of the word being typed and the next key to press.
 * text = target, typed = Bangla produced so far, buffer = Roman keys typed so far.
 */
export function avroHint(text, typed, buffer) {
  let p = 0;
  while (p < typed.length && p < text.length && typed[p] === text[p]) p++;
  if (p >= text.length) return null;
  if (text[p] === ' ') return { word: '', latin: '␣', next: ' ' };
  const ws = text.lastIndexOf(' ', p) + 1, we = text.indexOf(' ', p), w = text.slice(ws, we < 0 ? text.length : we);
  const latin = toAvroWord(w);
  if (latin == null) return null;
  const buf = buffer.slice(buffer.lastIndexOf(' ') + 1);                         // Roman keys of the word being typed
  if (latin.startsWith(buf)) return { word: w, latin, next: latin[buf.length] || ' ', at: buf.length };   // on the canonical spelling (also mid-conversion, e.g. "c" on the way to "ch")
  if (p >= typed.length) {                                                         // another valid spelling: continue from the matching Bangla position
    for (let i = latin.length; i > 0; i--) { const c = word(latin.slice(0, i)); if (w.startsWith(c) && c.length <= p - ws) return { word: w, latin, next: latin[i] || ' ', at: i }; }
  }
  return { word: w, latin, next: '⌫', at: 0, backspace: true };                    // typed something that cannot lead to the target
}
