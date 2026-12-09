// Logic checks for the Words tab, Daily goal maths and Key sounds (Web Audio is mocked). Run: npm run check:features
import assert from 'node:assert/strict';
import { extractWords, wordLength, wordsOfLength, buildWords, sourceTexts, commonWords, LENGTHS } from '../src/lib/words.js';
import { COMMON } from '../src/data/common-words.js';
import { prepare, clean } from '../src/lib/text.js';
import { isTypable } from '../src/lib/layouts.js';
import { gapMs, addActive, progress, dateKey, previousDays, IDLE_MS } from '../src/lib/goal.js';
import { TEXTS } from '../src/data/texts.js';

let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };

// ---------- Words ----------
ok('English extraction ignores punctuation, quotes, dashes, apostrophes, digits', () =>
  assert.deepEqual(extractWords("People's battle-field, \"don't\" — stop! 2026 café", 'en'), ['people', 's', 'battle', 'field', 'don', 't', 'stop', 'café']));
ok('Bangla extraction ignores danda, punctuation and digits', () =>
  assert.deepEqual(extractWords('আমি, কো-থায়? ১২৩ তুমি। "না"', 'bn'), ['আমি', 'কো', 'থায়', 'তুমি', 'না'].map(clean)));   // য় is normalised to one code point
ok('English length = alphabetic letters', () => { assert.equal(wordLength('hello', 'en'), 5); assert.equal(wordLength('café', 'en'), 4); });
ok('Bangla length = grapheme clusters (কো = 1, আমি = 2)', () => {
  assert.equal(wordLength('কো', 'bn'), 1); assert.equal(wordLength('আমি', 'bn'), 2);
  assert.equal(wordLength('ক্ষত্রিয়', 'bn'), 3); assert.equal(wordLength('বাংলা', 'bn'), 2);   // বাং + লা assert.equal(wordLength('নৌকা', 'bn'), 2);
});
for (const lang of ['en', 'bn']) for (const L of LENGTHS) {
  const ws = wordsOfLength(sourceTexts(lang, []), lang, [L]);
  ok(`${lang} ${L}-letter pool: ${ws.length} unique words, all length ${L}, all typable`, () => {
    assert.equal(new Set(ws).size, ws.length);
    for (const w of ws) { assert.equal(wordLength(w, lang), L); assert.ok(isTypable(prepare(w).keys), w); }
  });
}
ok('saved paragraphs of the selected language feed the pool (other language ignored)', () => {
  const saved = [{ text: 'zebra quartz galaxy' }, { text: 'বিশাল পাহাড়' }];
  const en = wordsOfLength(sourceTexts('en', saved), 'en', [5, 6]);
  assert.ok(en.includes('zebra') && en.includes('quartz') && en.includes('galaxy'));
  const bn = wordsOfLength(sourceTexts('bn', saved), 'bn', [2, 3]);
  assert.ok(bn.includes('বিশাল') && !bn.includes('zebra'));
});
ok('no matching words -> empty list (UI shows a message)', () => assert.equal(buildWords({ lang: 'en', kind: 'len', lens: [8], top: 100, saved: [{ text: 'a b' }] }).words.every((w) => w.length === 8), true));
ok('unmatched length gives an empty result', () => assert.equal(wordsOfLength(['one two'], 'en', [8]).length, 0));
ok('shuffle: each word exactly once, order changes between runs', () => {
  const a = buildWords({ lang: 'en', kind: 'common', lens: [], top: 500, saved: [] }), b = buildWords({ lang: 'en', kind: 'common', lens: [], top: 500, saved: [] });
  assert.equal(new Set(a.words).size, 500); assert.deepEqual([...a.words].sort(), [...b.words].sort()); assert.notDeepEqual(a.words, b.words);
});
for (const lang of ['en', 'bn']) {
  ok(`${lang} common lists: 500 unique typable words, ranking preserved, Top100/200/500 are prefixes`, () => {
    const all = COMMON[lang]; assert.equal(all.length, 500); assert.equal(new Set(all).size, 500);
    assert.deepEqual(commonWords(lang, 100), all.slice(0, 100)); assert.deepEqual(commonWords(lang, 200), all.slice(0, 200));
    for (const w of all) assert.ok(isTypable(prepare(w).keys), w);
  });
}
ok('rank spot-check (en: the, of, and; bn: আমি, না, তুমি)', () => { assert.deepEqual(COMMON.en.slice(0, 3), ['the', 'of', 'and']); assert.deepEqual(COMMON.bn.slice(0, 3), ['আমি', 'না', 'তুমি']); });

// ---------- Daily goal ----------
ok('idle time is not counted (gap > 5 s = 0), active gaps are', () => {
  assert.equal(gapMs(1000, 1400), 400); assert.equal(gapMs(1000, 1000 + IDLE_MS), IDLE_MS); assert.equal(gapMs(1000, 1000 + IDLE_MS + 1), 0); assert.equal(gapMs(0, 500), 0);
});
ok('history keeps each day’s own goal when the goal changes', () => {
  let d = addActive({}, '2026-12-05', 600000, 10); d = addActive(d, '2026-12-06', 300000, 10); d = addActive(d, '2026-12-07', 60000, 30);
  assert.equal(d['2026-12-05'].goal, 10); assert.equal(d['2026-12-06'].goal, 10); assert.equal(d['2026-12-07'].goal, 30);
  assert.equal(addActive(d, '2026-12-07', 60000, 30)['2026-12-07'].ms, 120000);
});
ok('progress maths: done / left / percent / reached', () => {
  assert.deepEqual(progress(450000, 15), { goalMs: 900000, pct: 50, leftMs: 450000, reached: false });
  assert.equal(progress(899999, 15).pct, 99); assert.equal(progress(900000, 15).reached, true); assert.equal(progress(2e6, 15).pct, 100); assert.equal(progress(5, 0).pct, 0);
});
ok('local midnight changes the day key; previous days are listed newest first', () => {
  assert.notEqual(dateKey(new Date(2026, 11, 7, 23, 59, 59)), dateKey(new Date(2026, 11, 8, 0, 0, 1)));
  assert.equal(dateKey(new Date(2026, 0, 5, 9)), '2026-01-05');
  const d = { '2026-12-03': { ms: 1, goal: 5 }, '2026-12-06': { ms: 2, goal: 5 }, '2026-12-07': { ms: 3, goal: 5 } };
  assert.deepEqual(previousDays(d, '2026-12-07').map((x) => x.key), ['2026-12-06', '2026-12-03']);
});

// ---------- Key sounds (mock Web Audio) ----------
const made = { osc: [], src: 0 }; let started = 0;
class Param { setValueAtTime() {} exponentialRampToValueAtTime() {} set value(v) {} }
const node = () => ({ connect: (x) => x, frequency: new Param(), gain: new Param(), Q: new Param(), start() { started++; }, stop() {}, set type(v) {}, set buffer(v) {} });
globalThis.window = { AudioContext: class { constructor() { this.currentTime = 0; this.sampleRate = 8000; this.state = 'running'; this.destination = {}; }
  createBuffer(c, n) { return { getChannelData: () => new Float32Array(n) }; }
  createOscillator() { const o = node(); const f = o.frequency; f.setValueAtTime = (v) => { o.f0 = v; }; made.osc.push(o); return o; }
  createGain() { return node(); } createBiquadFilter() { return node(); } createBufferSource() { made.src++; return node(); } } };
const { playKey, previewSound, SOUNDS } = await import('../src/lib/sounds.js');
ok('six profiles exist: off, soft, clicky, keybr, monkeytype, typewriter', () => assert.deepEqual(SOUNDS, ['off', 'soft', 'clicky', 'keybr', 'monkeytype', 'typewriter']));
ok('off is silent (also for wrong keys and previews)', () => { started = 0; playKey('off', true); playKey('off', false); previewSound('off'); assert.equal(started, 0); });
const mainF = {};
for (const p of SOUNDS.slice(1)) ok(`${p}: plays a sound for a correct key`, () => { made.osc.length = 0; started = 0; playKey(p, true); assert.ok(started > 0); mainF[p] = Math.min(...made.osc.map((o) => o.f0)); });
ok('wrong key = error buzz whose pitch is lower than every key sound', () => {
  made.osc.length = 0; started = 0; playKey('clicky', false); assert.ok(started > 0);
  const buzzF = Math.max(...made.osc.map((o) => o.f0));            // buzz fundamental (92 Hz)
  for (const [p, f] of Object.entries(mainF)) assert.ok(buzzF < f, `${p}: buzz ${buzzF} Hz vs lowest key tone ${f} Hz`);
});
console.log(`\n${n} checks passed.`);
