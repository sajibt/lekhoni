// Verifies that every built-in text (and random drills) can be typed key-for-key on the layouts.
// Simulates real keydown events via hintFor() -> resolveKey(). Run: npm run check:texts
import { TEXTS } from '../src/data/texts.js';
import { prepare } from '../src/lib/text.js';
import { hintFor, resolveKey, BIJOY, QWERTY } from '../src/lib/layouts.js';
import { makeDrill, makeWeakDrill, LEVELS } from '../src/lib/generators.js';

function simulate(keys) {
  let typed = '';
  while (typed.length < keys.length) {
    const h = hintFor(keys, typed.length);
    if (!h) throw new Error(`No key for ${JSON.stringify(keys[typed.length])} (U+${keys.codePointAt(typed.length).toString(16)}) at ${typed.length}`);
    const code = h.code, shiftKey = !!h.shift;
    const e = { code, shiftKey, key: code === 'Space' ? ' ' : (QWERTY[code] || [])[shiftKey ? 1 : 0] || '', getModifierState: () => false };
    const out = resolveKey(e, keys[typed.length]);
    if (!out || keys.substr(typed.length, out.length) !== out) throw new Error(`Mismatch at ${typed.length}: expected ${JSON.stringify(keys[typed.length])} got ${JSON.stringify(out)}`);
    typed += out;
  }
}
let bad = 0;
const run = (name, raw) => { try { simulate(prepare(raw).keys); console.log('ok  ', name); } catch (e) { bad++; console.log('FAIL', name, '-', e.message); } };
for (const l of Object.keys(TEXTS)) TEXTS[l].forEach((t) => run(t.id, t.text));
for (const l of ['bn', 'en']) for (const lv of LEVELS.filter((x) => x !== 'weak')) run(`drill ${l}/${lv}`, makeDrill(l, lv, 200));
run('weak drill bn', makeWeakDrill('bn', ['ক', 'ি', 'ষ', 'ত'], 200)); run('weak drill en', makeWeakDrill('en', ['q', 'z'], 200)); run('weak drill fallback', makeWeakDrill('bn', [], 100));
console.log(bad ? `\n${bad} problem(s)` : '\nAll texts are typable.');
process.exit(bad ? 1 : 0);
