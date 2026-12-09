// Keyboard layouts + key resolution. Bangla = Bijoy (Unicode), English = QWERTY.
// Each entry: physical key code -> [normal, shifted]
import { isBn } from './text.js';

export const BIJOY = {
  Backquote: ['`', '~'], Digit1: ['১', '!'], Digit2: ['২', '@'], Digit3: ['৩', '#'], Digit4: ['৪', '৳'],
  Digit5: ['৫', '%'], Digit6: ['৬', '^'], Digit7: ['৭', 'ঁ'], Digit8: ['৮', '*'], Digit9: ['৯', '('],
  Digit0: ['০', ')'], Minus: ['-', '_'], Equal: ['=', '+'],
  KeyQ: ['ঙ', 'ং'], KeyW: ['য', '\u09DF'], KeyE: ['ড', 'ঢ'], KeyR: ['প', 'ফ'], KeyT: ['ট', 'ঠ'],
  KeyY: ['চ', 'ছ'], KeyU: ['জ', 'ঝ'], KeyI: ['হ', 'ঞ'], KeyO: ['গ', 'ঘ'], KeyP: ['\u09DC', '\u09DD'],
  BracketLeft: ['[', '{'], BracketRight: [']', '}'], Backslash: ['ৎ', 'ঃ'],
  KeyA: ['ৃ', '\u09B0\u09CD'], /* Shift+A = রেফ (র্) */ KeyS: ['ু', 'ূ'], KeyD: ['ি', 'ী'], KeyF: ['া', 'অ'], KeyG: ['্', '।'],
  KeyH: ['ব', 'ভ'], KeyJ: ['ক', 'খ'], KeyK: ['ত', 'থ'], KeyL: ['দ', 'ধ'], Semicolon: [';', ':'], Quote: ["'", '"'],
  KeyZ: ['্র', '্য'], KeyX: ['ও', 'ৗ'], KeyC: ['ে', 'ৈ'], KeyV: ['র', 'ল'], KeyB: ['ন', 'ণ'],
  KeyN: ['স', 'ষ'], KeyM: ['ম', 'শ'], Comma: [',', '<'], Period: ['.', '>'], Slash: ['/', '?'],
};

const PUNCT = 'Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal BracketLeft BracketRight Backslash Semicolon Quote Comma Period Slash'.split(' ');
const PUNCT_CH = ['`~', '1!', '2@', '3#', '4$', '5%', '6^', '7&', '8*', '9(', '0)', '-_', '=+', '[{', ']}', '\\|', ';:', "'\"", ',<', '.>', '/?'];
export const QWERTY = {};
PUNCT.forEach((c, i) => (QWERTY[c] = [PUNCT_CH[i][0], PUNCT_CH[i][1]]));
for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') QWERTY['Key' + ch] = [ch.toLowerCase(), ch];

export const ROWS = [
  'Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal'.split(' '),
  [...'QWERTYUIOP'].map((x) => 'Key' + x).concat(['BracketLeft', 'BracketRight', 'Backslash']),
  [...'ASDFGHJKL'].map((x) => 'Key' + x).concat(['Semicolon', 'Quote']),
  ['ShiftL', ...[...'ZXCVBNM'].map((x) => 'Key' + x), 'Comma', 'Period', 'Slash', 'ShiftR'],
];

const reverse = (map) => {
  const r = {};
  for (const code of Object.keys(map)) map[code].forEach((ch, i) => { if (!r[ch]) r[ch] = { code, shift: i === 1 }; });
  return r;
};
const BREV = reverse(BIJOY), QREV = reverse(QWERTY);

/** Which key should be pressed next? (used by the on-screen keyboard) */
export function hintFor(keys, pos) {
  const c = keys[pos];
  if (!c) return null;
  if (c === ' ') return { code: 'Space', shift: false };
  if (isBn(c)) return BREV[keys.substr(pos, 2)] || BREV[c] || null;
  return QREV[c] || null;
}

/**
 * Turn a keydown event into the text it produces.
 * Bangla expected -> Bijoy by PHYSICAL key (OS keyboard language is irrelevant; CapsLock acts as Shift on letters).
 * Anything else   -> the normal character of the key.
 */
export function resolveKey(e, expected) {
  if (e.code === 'Space' || e.key === ' ') return ' ';
  const b = BIJOY[e.code];
  if (b && isBn(expected)) {
    let shift = e.shiftKey;
    if (e.code.startsWith('Key') && e.getModifierState && e.getModifierState('CapsLock')) shift = !shift;
    return b[shift ? 1 : 0];
  }
  return e.key && e.key.length === 1 ? e.key : '';
}

/** True if every character of `keys` can be produced on the layouts (used to filter words). */
export function isTypable(keys) {
  for (let p = 0; p < keys.length;) {
    if (!hintFor(keys, p)) return false;
    p += isBn(keys[p]) && BREV[keys.substr(p, 2)] ? 2 : 1;
  }
  return true;
}

/** Physical key for an expected character or key-pair (e.g. '্র'): {code, shift} or null. Used by the weak-key heatmap. */
export const keyOf = (ch) => (ch.length > 1 ? BREV[ch] : isBn(ch) ? BREV[ch] : QREV[ch]) || null;
