// Words tab: Unicode-aware word extraction, length counting, pools and shuffling.
import { clean, clusterCount, detectLang, prepare } from './text.js';
import { isTypable } from './layouts.js';
import { TEXTS } from '../data/texts.js';
import { COMMON } from '../data/common-words.js';

export const LENGTHS = [2, 3, 4, 5, 6, 7, 8];
export const TOPS = [100, 200, 500];

// A word = a maximal run of letters. Everything else (spaces, punctuation, quotes, commas, dashes, apostrophes,
// digits, the danda ।) separates words and is ignored, so "battle-field" -> battle, field and "people's" -> people.
const EN_RE = /\p{Script=Latin}+/gu;                                             // Unicode-aware (café stays one token)
const BN_RE = /[\u0981-\u0983\u0985-\u09B9\u09BC-\u09CE\u09D7\u09DC-\u09DF]+/g;  // Bengali letters + signs, no digits/danda
const BN_START = /^[\u0985-\u09B9\u09CE\u09DC-\u09DF]/;                          // a word must start with a letter

export function extractWords(text, lang) {
  const t = clean(text);
  if (lang === 'bn') return (t.match(BN_RE) || []).filter((w) => BN_START.test(w));
  return (t.match(EN_RE) || []).map((w) => w.toLowerCase());
}

/** English: number of alphabetic letters. Bangla: number of visible grapheme clusters (কো = 1, আমি = 2). */
export const wordLength = (w, lang) => (lang === 'bn' ? clusterCount(w) : [...w].length);

export const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/** Texts of the selected language: built-in passages + saved paragraphs. */
export const sourceTexts = (lang, saved = []) =>
  TEXTS[lang].map((p) => p.text).concat(saved.filter((s) => detectLang(s.text) === lang).map((s) => s.text));

/** Unique words of the wanted lengths (first-seen order), only words that can really be typed on the layout. */
export function wordsOfLength(texts, lang, lens) {
  const want = new Set(lens), seen = new Set(), out = [];
  for (const text of texts) {
    for (const w of extractWords(text, lang)) {
      if (seen.has(w) || !want.has(wordLength(w, lang))) continue;
      seen.add(w);
      if (isTypable(prepare(w).keys)) out.push(w);
    }
  }
  return out;
}

/** Fixed ranked list (index 0 = most frequent), cut to the top N. */
export const commonWords = (lang, top) => COMMON[lang].slice(0, top);

/** Everything the Words tab needs; every call returns a fresh shuffle, each word exactly once. */
export function buildWords({ lang, kind, lens, top, saved }) {
  const pool = kind === 'common' ? commonWords(lang, top) : wordsOfLength(sourceTexts(lang, saved), lang, lens);
  const words = shuffle(pool);
  return { words, text: words.join(' '), size: pool.length };
}
