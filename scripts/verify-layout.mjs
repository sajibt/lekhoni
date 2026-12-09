// Checks our Bijoy map against key sequences documented by independent public Bijoy guides
// (tipsblogbd.com, bdictclub.net, scribd "Bijoy Typing Layout", Bijoy Typing Guide PDF) and the official
// bijoyekushe.net.bd tutor page. Each entry: character -> physical key sequence.  Run: npm run verify:layout
import { resolveKey } from '../src/lib/layouts.js';
import { expand } from '../src/lib/text.js';

const T = {
  // vowels (independent vowels = G + sign key, অ = Shift+F, ও = X)
  'অ': 'Shift+F', 'আ': 'G F', 'ই': 'G D', 'ঈ': 'G Shift+D', 'উ': 'G S', 'ঊ': 'G Shift+S', 'ঋ': 'G A', 'এ': 'G C', 'ঐ': 'G Shift+C', 'ও': 'X', 'ঔ': 'G Shift+X',
  // consonants
  'ক': 'J', 'খ': 'Shift+J', 'গ': 'O', 'ঘ': 'Shift+O', 'ঙ': 'Q', 'চ': 'Y', 'ছ': 'Shift+Y', 'জ': 'U', 'ঝ': 'Shift+U', 'ঞ': 'Shift+I',
  'ট': 'T', 'ঠ': 'Shift+T', 'ড': 'E', 'ঢ': 'Shift+E', 'ণ': 'Shift+B', 'ত': 'K', 'থ': 'Shift+K', 'দ': 'L', 'ধ': 'Shift+L', 'ন': 'B',
  'প': 'R', 'ফ': 'Shift+R', 'ব': 'H', 'ভ': 'Shift+H', 'ম': 'M', 'য': 'W', 'র': 'V', 'ল': 'Shift+V', 'শ': 'Shift+M', 'ষ': 'Shift+N',
  'স': 'N', 'হ': 'I', '\u09DC': 'P', '\u09DD': 'Shift+P', '\u09DF': 'Shift+W', 'ং': 'Shift+Q', 'ঁ': 'Shift+7',
  // signs
  'া': 'F', 'ি': 'D', 'ী': 'Shift+D', 'ু': 'S', 'ূ': 'Shift+S', 'ৃ': 'A', 'ে': 'C', 'ৈ': 'Shift+C', 'ৗ': 'Shift+X',
  'র্': 'Shift+A', '্': 'G', '্য': 'Shift+Z', '্র': 'Z', '।': 'Shift+G', 'ো': 'C F', 'ৌ': 'C Shift+X',
  // documented conjuncts / words
  'ক্ষ': 'J G Shift+N', 'ক্ষ্ম': 'J G Shift+N G M', 'ক্ত': 'J G K', 'দ্ম': 'L G M', 'ণ্ঠ': 'Shift+B G Shift+T', 'ষ্ঠ': 'Shift+N G Shift+T',
  'ছাতা': 'Shift+Y F K F', 'ঢাকা': 'Shift+E F J F', 'বাঘ': 'H F Shift+O', 'ঝাম': 'Shift+U F M', 'ধার্য': 'Shift+L F V Shift+Z', 'ধাতু': 'Shift+L F K S',
};
const key = (tok) => { const [a, b] = tok.split('+'); const k = b || a, sh = !!b; return { code: /^\d$/.test(k) ? 'Digit' + k : 'Key' + k, shiftKey: sh, key: '', getModifierState: () => false }; };
let bad = 0;
for (const [ch, seq] of Object.entries(T)) {
  const got = seq.split(' ').map((t) => resolveKey(key(t), 'ক')).join('');
  const want = expand(ch);
  if (got !== want) { bad++; console.log('MISMATCH', ch, '(' + seq + ')', 'got', JSON.stringify(got), 'want', JSON.stringify(want)); }
}
console.log(Object.keys(T).length - bad + '/' + Object.keys(T).length + ' documented sequences match.');
console.log('\nNOT cross-checkable (sources disagree) – confirm on your exam keyboard/software:');
console.log('  ৎ  = \\ (official tutor page) vs Shift+/ (one blog)    ঃ = Shift+\\ (official page, 2 sources) vs / (one blog)');
console.log('  ৳  = Shift+4 (official tutor page only)');
process.exit(bad ? 1 : 0);
