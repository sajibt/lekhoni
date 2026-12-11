// Avro Phonetic checks: official examples, every built-in text/common word round-trips, settle window, hint-driven typing. npm run check:avro
import assert from 'node:assert/strict';
import { parse, avroConvert, toAvro, toAvroWord, avroSupported, avroHint } from '../src/lib/avro.js';
import { AVRO } from '../src/data/avro-patterns.js';
import { TEXTS } from '../src/data/texts.js';
import { COMMON } from '../src/data/common-words.js';
import { clean } from '../src/lib/text.js';
import { hintFor } from '../src/lib/layouts.js';
import { AV_VOWELS, AV_CONS, AV_SPECIAL, AV_WORDS } from '../src/data/avro-guide.js';

let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };
ok('official data loaded unchanged: 289 patterns, 20 with context rules', () => { assert.equal(AVRO.patterns.length, 289); assert.equal(AVRO.patterns.filter((p) => p.rules).length, 20); assert.equal(AVRO.vowel, 'aeiou'); assert.equal(AVRO.casesensitive, 'oiudgjnrstyz'); });
const EX = {
  'ami banglay gan gai': 'আমি বাংলায় গান গাই', 'amar sOnar bangla': 'আমার সোনার বাংলা', ami: 'আমি', krri: 'কৃ', rri: 'ঋ', OI: 'ঐ', kOI: 'কৈ',
  k: 'ক', kh: 'খ', g: 'গ', gh: 'ঘ', Ng: 'ঙ', c: 'চ', ch: 'ছ', j: 'জ', jh: 'ঝ', NG: 'ঞ', T: 'ট', Th: 'ঠ', D: 'ড', Dh: 'ঢ', N: 'ণ', t: 'ত', th: 'থ', d: 'দ', dh: 'ধ', n: 'ন',
  p: 'প', ph: 'ফ', f: 'ফ', b: 'ব', bh: 'ভ', v: 'ভ', m: 'ম', z: 'য', r: 'র', l: 'ল', sh: 'শ', S: 'শ', Sh: 'ষ', s: 'স', h: 'হ', R: 'ড়', Rh: 'ঢ়', y: 'ইয়', ay: 'আয়', ng: 'ং', ':': 'ঃ', '^': 'ঁ', 't``': 'ৎ',
  kkh: 'ক্ষ', gg: 'জ্ঞ', ka: 'কা', ki: 'কি', kI: 'কী', ku: 'কু', kU: 'কূ', ke: 'কে', kO: 'কো', kOU: 'কৌ', '$': '৳', '.': '।', 123: '১২৩', a: 'আ', i: 'ই', u: 'উ', e: 'এ', O: 'ও', OU: 'ঔ', kt: 'ক্ত', bondhu: 'বন্ধু', dhorrmo: 'ধর্ম', korrmo: 'কর্ম', sworrgo: 'স্বর্গ', prem: 'প্রেম', bangladesh: 'বাংলাদেশ', shikkha: 'শিক্ষা', kkhoma: 'ক্ষমা', jonmo: 'জন্ম', dhormo: 'ধরম',
};
for (const [lat, bn] of Object.entries(EX)) ok(`"${lat}" → ${bn}`, () => assert.equal(avroConvert(lat), clean(bn)));   // clean() = the same য় ড় ঢ় normalisation the app applies to targets
ok('capitals matter only for o i u d g j n r s t y z (fixString)', () => { assert.equal(avroConvert('KA'), avroConvert('ka')); assert.notEqual(avroConvert('T'), avroConvert('t')); });
ok('ZWJ/ZWNJ from conjunct patterns are stripped for comparison', () => assert.ok(!/[\u200c\u200d]/.test(avroConvert('rZ') + avroConvert('kry') + avroConvert('k,,t'))));
ok('per-word conversion equals converting the whole string at once', () => { const s = 'ami banglay gan gai, tumi kothay? 12 OI'; assert.equal(avroConvert(s), parse(s).replace(/[\u200c\u200d]/g, '')); });

const words = new Set();
for (const t of [...TEXTS.bn.map((x) => x.text), COMMON.bn.join(' ')]) clean(t).split(' ').forEach((w) => words.add(w));
let bad = [];
for (const w of words) { const l = toAvroWord(w); if (l == null || avroConvert(l) !== w) bad.push(w); }
ok(`every Bangla word of the built-in passages + Top-500 can be typed with Avro (${words.size} words round-trip)`, () => assert.deepEqual(bad, []));
ok('whole built-in passages are supported and round-trip', () => { for (const t of TEXTS.bn) { const x = clean(t.text), l = toAvro(x); assert.ok(l); assert.equal(avroConvert(l), x); } });
ok('unsupported text is detected (Latin letters / ASCII digits inside Bangla)', () => { assert.equal(avroSupported('আমি ok'), false); assert.equal(avroSupported('বছর 2026'), false); assert.equal(avroSupported('আমি, তুমি।'), true); });

// Settle window: following the canonical spelling must never be flagged wrong
const W = 3;
const settledOk = (typed, keys) => keys.startsWith(typed.slice(0, Math.max(0, typed.length - W)));
ok(`canonical typing is never flagged as a mistake (settle window ${W})`, () => {
  for (const t of TEXTS.bn) { const x = clean(t.text), lat = toAvro(x); for (let i = 1; i <= lat.length; i++) assert.ok(settledOk(avroConvert(lat.slice(0, i)), x), `${i}: ${avroConvert(lat.slice(0, i))}`); }
  for (const w of COMMON.bn) { const lat = toAvroWord(w); for (let i = 1; i <= lat.length; i++) assert.ok(settledOk(avroConvert(lat.slice(0, i)), w), w + ' ' + i); }
});
ok('a wrong key IS flagged once it leaves the settle window', () => assert.equal(settledOk(avroConvert('amxxxxx'), 'আমি'), false));

// Hint-driven typing: always pressing the hinted key types the whole passage exactly
ok('following the on-screen hint (next key) types every built-in passage perfectly', () => {
  for (const t of TEXTS.bn) {
    const x = clean(t.text); let buf = '', guard = 0;
    while (avroConvert(buf) !== x && guard++ < x.length * 4) { const h = avroHint(x, avroConvert(buf), buf); assert.ok(h, 'hint at ' + buf.length); if (h.backspace) { buf = buf.slice(0, -1); continue; } assert.ok(hintFor(h.next, 0), 'key for ' + h.next); buf += h.next; }
    assert.equal(avroConvert(buf), x);
  }
});
ok('hint hint: next key, mid-conversion (c→ch) is not an error, a wrong key says Backspace', () => { const x = 'আমি'; assert.equal(avroHint(x, avroConvert('a'), 'a').next, 'm'); const wrong = avroHint(x, avroConvert('ax'), 'ax'); assert.equal(wrong.backspace, true); assert.equal(avroHint('বছর', avroConvert('bc'), 'bc').next, 'h'); /* mid-conversion is NOT an error */ });
ok('every Guide-page entry is what the Avro engine really produces', () => {
  const bad = [];
  for (const [r, ind, kar] of AV_VOWELS) { if (avroConvert(r) !== clean(ind)) bad.push([r, avroConvert(r), ind]); if (kar !== '—' && avroConvert('k' + r) !== clean('ক' + kar)) bad.push(['k' + r, avroConvert('k' + r), 'ক' + kar]); if (kar === '—' && avroConvert('k' + r) !== 'ক') bad.push(['k' + r]); }
  for (const [r, b] of [...AV_CONS, ...AV_SPECIAL, ...AV_WORDS]) if (avroConvert(r) !== clean(b)) bad.push([r, avroConvert(r), b]);
  assert.deepEqual(bad, []);
});
console.log(`\n${n} checks passed.`);
