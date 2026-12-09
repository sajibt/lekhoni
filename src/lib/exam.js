// Mock exam helpers: exam text, word-level grading, pass/fail.
import { shuffle, sourceTexts } from './words.js';

export const EXAM_SECS = [180, 300, 600, 900];
export const EXAM_DEFAULTS = { secs: 300, acc: 90, strict: true, name: '' };

/** Long enough for ~85 WPM for the whole duration: shuffled passages (built-in + saved), repeated if needed. */
export function buildExamText(lang, saved, secs) {
  const pool = shuffle(sourceTexts(lang, saved)), need = Math.ceil((secs / 60) * 425), out = [];
  let len = 0;
  while (pool.length && len <= need) for (const t of pool) { out.push(t); len += t.length + 1; if (len > need) break; }
  return out.join(' ');
}

/** Word-level grading: a word counts once fully typed; it is correct only if every character matches. */
export function wordStats(typed, keys) {
  let a = 0, words = 0, correct = 0;
  for (const w of keys.split(' ')) {
    const b = a + w.length;
    if (typed.length >= b) { words++; if (typed.slice(a, b) === w) correct++; }
    a = b + 1;
  }
  return { words, correct, wrong: words - correct };
}

export const gradeExam = (r, passWpm, minAcc) => {
  const wpmOk = r.net >= passWpm, accOk = r.acc >= minAcc;
  return { wpmOk, accOk, pass: wpmOk && accOk };
};
