#!/usr/bin/env python3
"""Regenerates src/data/avro-patterns.js from the official OmicronLab Avro Phonetic library.
   Source: https://github.com/omicronlab/avro-pad  (src/js/avro.min.js, Avro.Phonetic.data)  – Mozilla Public License 1.1
   usage: python3 scripts/build-avro-data.py path/to/avro.min.js
"""
import json, re, sys
s = open(sys.argv[1], encoding='utf-8').read()
i = s.find('data:{patterns:[') + 5
depth = 0; j = i; q = None; esc = False
while True:                                   # find the matching closing brace of the data object
    c = s[j]
    if q:
        if esc: esc = False
        elif c == '\\': esc = True
        elif c == q: q = None
    elif c in '"\'': q = c
    elif c == '{': depth += 1
    elif c == '}':
        depth -= 1
        if depth == 0: break
    j += 1
d = json.loads(re.sub(r'([{,\[])\s*([A-Za-z_]\w*)\s*:', r'\1"\2":', s[i:j + 1]))
body = json.dumps(d, ensure_ascii=False, indent=1).replace('\u200c', '\\u200c').replace('\u200d', '\\u200d')
head = """// Avro Phonetic rule data (patterns, vowel/consonant/case-sensitive sets).
// Taken unchanged (re-formatted only) from the OmicronLab "AvroPad" JavaScript library, Avro.Phonetic.data:
//   https://github.com/omicronlab/avro-pad  (src/js/avro.min.js)      Copyright © OmicronLab – https://www.omicronlab.com
// Licensed under the Mozilla Public License, Version 1.1 (see /licenses/MPL-1.1.txt). This file stays under the MPL;
// the matching algorithm that uses it (src/lib/avro.js) is a fresh implementation of the published behaviour.
export const AVRO = """
open('src/data/avro-patterns.js', 'w', encoding='utf-8').write(head + body + ';\n')
print('patterns:', len(d['patterns']))
