// Text preparation: cleaning, Bijoy key-expansion and cluster splitting.

export const isBn = (c) => !!c && /[\u0980-\u09FF\u0964\u0965]/.test(c); // includes the danda ।

// Bijoy has no dedicated keys for most independent vowels: they are typed as  G (hasanta) + the vowel-sign key:
//   আ = G,F   ই = G,D   ঈ = G,Shift+D   উ = G,S   ঊ = G,Shift+S   ঋ = G,A   এ = G,C   ঐ = G,Shift+C   ঔ = G,Shift+X
// (অ = Shift+F and ও = X have their own keys.)  ো = C,F and ৌ = C,Shift+X are plain sign sequences.
// If your exam software differs, edit this table only.
export const IND = {
  '\u0986': '\u09CD\u09BE', '\u0987': '\u09CD\u09BF', '\u0988': '\u09CD\u09C0', '\u0989': '\u09CD\u09C1',
  '\u098A': '\u09CD\u09C2', '\u098B': '\u09CD\u09C3', '\u098F': '\u09CD\u09C7', '\u0990': '\u09CD\u09C8', '\u0994': '\u09CD\u09D7',
  '\u09CB': '\u09C7\u09BE', '\u09CC': '\u09C7\u09D7',
};
const IND_RE = /[\u0986\u0987\u0988\u0989\u098A\u098B\u098F\u0990\u0994\u09CB\u09CC]/g;
export const expand = (s) => s.replace(IND_RE, (m) => IND[m]);

/** Normalise pasted text so it can be typed key-for-key. */
export function clean(t = '') {
  return t
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-').replace(/…/g, '...').replace(/\u00a0/g, ' ')
    .replace(/\u09A1\u09BC/g, '\u09DC').replace(/\u09A2\u09BC/g, '\u09DD').replace(/\u09AF\u09BC/g, '\u09DF')
    .replace(/\s+/g, ' ').trim();
}

// One "cluster" = one visible Bangla unit (conjunct + vowel signs) or any other single char.
const CL = /(?:[\u0985-\u09B9\u09CE\u09DC-\u09DF]\u09CD)*[\u0985-\u09B9\u09CE\u09DC-\u09DF][\u09BC\u09BE-\u09CC\u09D7\u0981-\u0983]*|[\s\S]/gu;

/**
 * text     – cleaned text shown to the user
 * keys     – the exact character sequence the user must produce
 * (avro: true → keys = the Bangla text itself, no Bijoy expansion)
 * clusters – d: display string, e: expected keys, a: offset of e inside `keys`
 */
export function prepare(raw, { avro = false } = {}) {
  const text = clean(raw);
  const clusters = [];
  let a = 0, keys = '';
  for (const m of text.matchAll(CL)) {
    const e = avro ? m[0] : expand(m[0]);      // Avro types the Bangla text itself, Bijoy types key sequences
    clusters.push({ d: m[0], e, a });
    a += e.length; keys += e;
  }
  return { text, keys, clusters };
}

/** Number of visible Bangla units (grapheme-like clusters) in a string: কো = 1, আমি = 2. */
export const clusterCount = (s) => [...s.matchAll(CL)].length;

export const detectLang = (t) => ((t.match(/[\u0980-\u09FF\u0964\u0965]/g) || []).length / Math.max(1, t.length) > 0.3 ? 'bn' : 'en');
