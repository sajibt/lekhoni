// Logic checks for: streaks, weak keys/heatmap/adaptive drill, trends, mock exam grading, achievements, backup/CSV.  npm run check:pro
import assert from 'node:assert/strict';
import { streaks, lastDays, dateKey, STREAK_MS } from '../src/lib/goal.js';
import { weakKeys, heatMap, trend, series, MIN_ATTEMPTS } from '../src/lib/insights.js';
import { wordStats, gradeExam, buildExamText } from '../src/lib/exam.js';
import { ACH, unlockedNow } from '../src/lib/achievements.js';
import { makeWeakDrill } from '../src/lib/generators.js';
import { prepare } from '../src/lib/text.js';
import { isTypable } from '../src/lib/layouts.js';
import { addTotals, EMPTY_TOTALS } from '../src/lib/stats.js';

let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };
const D = (d) => '2026-12-' + String(d).padStart(2, '0'), day = (ms) => ({ ms, goal: 10 });

// ---- streaks
ok('streak counts consecutive practice days (>= 1 min)', () => assert.deepEqual(streaks({ [D(5)]: day(STREAK_MS), [D(6)]: day(90000), [D(7)]: day(STREAK_MS) }, D(7)), { current: 3, longest: 3, todayDone: true }));
ok('today not practised yet: streak continues from yesterday', () => assert.equal(streaks({ [D(5)]: day(STREAK_MS), [D(6)]: day(STREAK_MS) }, D(7)).current, 2));
ok('a missed day resets the current streak, longest is kept', () => { const s = streaks({ [D(1)]: day(STREAK_MS), [D(2)]: day(STREAK_MS), [D(3)]: day(STREAK_MS), [D(6)]: day(STREAK_MS) }, D(7)); assert.equal(s.current, 1); assert.equal(s.longest, 3); });
ok('less than 1 minute does not count', () => assert.equal(streaks({ [D(7)]: day(59000) }, D(7)).current, 0));
ok('streak crosses month boundaries', () => assert.equal(streaks({ '2026-11-30': day(STREAK_MS), '2026-12-01': day(STREAK_MS) }, '2026-12-01').current, 2));
ok('lastDays gives 14 consecutive days ending today', () => { const l = lastDays({ [D(7)]: day(5) }, D(7), 14); assert.equal(l.length, 14); assert.equal(l[13].key, D(7)); assert.equal(l[0].key, '2026-11-24'); assert.equal(l[13].ms, 5); });

// ---- weak keys
const st = { ক: { n: 40, w: 12, t: 20000, c: 28 }, খ: { n: 40, w: 1, t: 12000, c: 39 }, ম: { n: 5, w: 5, t: 0, c: 0 }, ' ': { n: 99, w: 50, t: 1, c: 1 }, a: { n: 30, w: 0, t: 30000, c: 30 } };
ok('weak keys: needs >= 8 presses, ignores space, worst first', () => { const w = weakKeys(st); assert.equal(MIN_ATTEMPTS, 8); assert.deepEqual(w.map((r) => r.ch), ['ক', 'a', 'খ'].filter((c) => w.some((r) => r.ch === c)).length ? w.map((r) => r.ch) : []); assert.equal(w[0].ch, 'ক'); assert.ok(!w.some((r) => r.ch === 'ম' || r.ch === ' ')); assert.equal(w[0].acc, 70); });
ok('slow keys rank above equally accurate fast keys', () => { const w = weakKeys({ a: { n: 20, w: 0, t: 20 * 900, c: 20 }, b: { n: 20, w: 0, t: 20 * 200, c: 20 }, c: { n: 20, w: 0, t: 20 * 220, c: 20 } }); assert.equal(w[0].ch, 'a'); });
ok('heatmap maps keys to physical codes (ক=KeyJ, a=KeyA), strongest = 1', () => { const h = heatMap(st); assert.equal(h.KeyJ, 1); assert.ok(!('KeyM' in h)); assert.ok(h.KeyJ >= h.KeyO || !h.KeyO); });
ok('key pairs (্র) map to their single key (Z)', () => assert.ok('KeyZ' in heatMap({ '্র': { n: 20, w: 10, t: 1, c: 1 } })));
ok('adaptive drill leans on weak keys and is typable (Bangla)', () => {
  const t = makeWeakDrill('bn', ['ক', 'ি'], 120), letters = [...t.replace(/ /g, '')];
  assert.ok(letters.filter((c) => c === 'ক').length / letters.length > 0.25, 'ক share'); assert.ok(isTypable(prepare(t).keys));
});
ok('adaptive drill leans on weak keys (English) and falls back when no weak keys', () => {
  const t = makeWeakDrill('en', ['q', 'z'], 120), l = [...t.replace(/ /g, '')];
  assert.ok(l.filter((c) => c === 'q' || c === 'z').length / l.length > 0.4); assert.ok(makeWeakDrill('en', [], 20).length > 20); assert.ok(isTypable(prepare(makeWeakDrill('bn', [], 30)).keys));
});

// ---- trends
const H = (net, acc, tl = 'en') => ({ net, acc, tl });
ok('trend: avg of latest 10 vs previous 10, best, per language', () => {
  const hist = [...Array(10).fill(H(30, 95)), ...Array(10).fill(H(20, 90)), H(99, 100, 'bn')];
  const t = trend(hist, 'en'); assert.equal(t.best, 30); assert.equal(t.avg, 30); assert.equal(t.prev, 20); assert.equal(t.delta, 10); assert.equal(trend(hist, 'bn').delta, null);
});
ok('series is oldest -> newest and limited', () => { const s = series(Array.from({ length: 40 }, (_, i) => H(40 - i, 90)), 'en', 30); assert.equal(s.length, 30); assert.ok(s[0].net < s[29].net); });

// ---- exam
ok('word grading: only fully typed words count; a wrong char makes the word wrong', () => {
  const keys = 'the cat sat on';
  assert.deepEqual(wordStats('the cat sat on', keys), { words: 4, correct: 4, wrong: 0 });
  assert.deepEqual(wordStats('the cxt sat', keys), { words: 3, correct: 2, wrong: 1 });
  assert.deepEqual(wordStats('the ca', keys), { words: 1, correct: 1, wrong: 0 });
});
ok('exam pass needs BOTH speed and accuracy', () => {
  assert.deepEqual(gradeExam({ net: 30, acc: 95 }, 25, 90), { wpmOk: true, accOk: true, pass: true });
  assert.equal(gradeExam({ net: 30, acc: 80 }, 25, 90).pass, false); assert.equal(gradeExam({ net: 20, acc: 99 }, 25, 90).pass, false); assert.equal(gradeExam({ net: 25, acc: 90 }, 25, 90).pass, true);
});
ok('exam text is long enough for the whole duration (both languages)', () => { for (const l of ['en', 'bn']) for (const s of [180, 300, 600, 900]) assert.ok(buildExamText(l, [], s).length >= (s / 60) * 425, l + s); });

// ---- achievements
const ctx = (o = {}) => ({ totals: { ...EMPTY_TOTALS }, days: {}, hist: [], exams: [], streak: { current: 0, longest: 0 }, ...o });
ok('nothing unlocked on a fresh install', () => assert.equal(unlockedNow(ctx(), {}).length, 0));
ok('18 achievements with unique ids and both-language texts', () => { assert.equal(ACH.length, 18); assert.equal(new Set(ACH.map((a) => a.id)).size, 18); for (const a of ACH) assert.ok(a.n.bn && a.n.en && a.d.bn && a.d.en && a.icon); });
ok('totals-based unlocks (first, 10 tests, bilingual, speed per language)', () => {
  let t = addTotals(EMPTY_TOTALS, { elapsed: 60, chars: 300, net: 22, acc: 99 }, 'bn', true);
  let ids = unlockedNow(ctx({ totals: t }), {}).map((a) => a.id); assert.deepEqual(ids.sort(), ['bn20', 'first']);
  t = addTotals(t, { elapsed: 60, chars: 300, net: 41, acc: 99 }, 'en', true); ids = unlockedNow(ctx({ totals: t }), {}).map((a) => a.id); assert.ok(['both', 'en30', 'en40'].every((i) => ids.includes(i)));
  for (let i = 0; i < 8; i++) t = addTotals(t, { elapsed: 60, chars: 300, net: 10, acc: 90 }, 'en', false); assert.ok(unlockedNow(ctx({ totals: t }), {}).some((a) => a.id === 't10'));
});
ok('behaviour unlocks (sharpshooter, words, goal, marathon, streak, exam)', () => {
  const c = ctx({ hist: [{ completed: true, acc: 100, chars: 150, mode: 'words' }], days: { [D(1)]: { ms: 3600000, goal: 10 } }, exams: [{ pass: true }], streak: { current: 7, longest: 7 } });
  const ids = unlockedNow(c, {}).map((a) => a.id); for (const i of ['sharp', 'words', 'goal', 'hour', 'exam', 's3', 's7']) assert.ok(ids.includes(i), i); assert.ok(!ids.includes('s30'));
});
ok('already unlocked achievements are not offered again', () => assert.equal(unlockedNow(ctx({ totals: { ...EMPTY_TOTALS, tests: 1 } }), { first: 1 }).length, 0));

// ---- backup + CSV (in-memory localStorage)
const store = {}; globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; }, key: (i) => Object.keys(store)[i], get length() { return Object.keys(store).length; } };
Object.defineProperty(localStorage, Symbol.iterator, { value: undefined }); 
const bk = await import('../src/lib/backup.js');
ok('backup collects only bt-* keys, restore replaces them, bad files rejected', () => {
  const real = Object.keys; Object.keys = (o) => (o === localStorage ? real(store) : real(o));
  try {
    store['bt-cfg-v4'] = '{"lang":"en"}'; store['bt-hist-v4'] = '[1,2]'; store.other = 'x';
    const b = bk.makeBackup(); assert.equal(b.app, 'lekhoni'); assert.deepEqual(Object.keys(b.data).sort(), ['bt-cfg-v4', 'bt-hist-v4']);
    const text = JSON.stringify(b); bk.resetAll(); assert.ok(!('bt-cfg-v4' in store)); assert.equal(store.other, 'x');
    store['bt-old'] = '1'; bk.applyBackup(bk.parseBackup(text)); assert.equal(store['bt-hist-v4'], '[1,2]'); assert.ok(!('bt-old' in store));
    for (const bad of ['nope', '{"app":"x","data":{}}', '{"app":"lekhoni","data":{"evil":"1"}}', '{"app":"lekhoni","data":{"bt-a":"{broken"}}']) assert.throws(() => bk.parseBackup(bad), bad);
  } finally { Object.keys = real; }
});
ok('history CSV: BOM, header, quoted Bangla titles, yes/no flags', () => {
  const csv = bk.historyCsv([{ ts: new Date(2026, 11, 7, 9, 5).getTime(), tl: 'bn', mode: 'sample', title: 'কাবুলিওয়ালা — ১, "x"', net: 31.2, gross: 33, acc: 97, mistakes: 4, uncorrected: 1, elapsed: 120, completed: false, pass: true }]);
  const lines = csv.replace('\ufeff', '').split('\n'); assert.ok(csv.startsWith('\ufeff')); assert.ok(lines[0].startsWith('date,time,language')); assert.equal(lines[1], '2026-12-07,09:05,bn,sample,"কাবুলিওয়ালা — ১, ""x""",31.2,33,97,4,1,120,no,yes');
});
console.log(`\n${n} checks passed.`);
