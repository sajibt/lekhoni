# Data sources, attribution and licences

## Common-word lists (Words tab → "Common words")
* **English – Google 10,000 English words** (`data-source/google-10000-english.txt`), by Josh Kaufman
  (<https://github.com/first20hours/google-10000-english>). Derived from the *Google Web Trillion Word Corpus*
  (Thorsten Brants & Alex Franz), distributed by the Linguistic Data Consortium (LDC2006T13); the subset was compiled by
  Peter Norvig (<https://norvig.com/ngrams/>). The repository states that educational and personal/research use is
  permitted (LDC licence, Norvig's MIT licence, US fair use) and does **not** recommend commercial use without licensing
  from the LDC. This app uses only the first 500 words, in their original rank order.
* **Bangla – FrequencyWords** (`data-source/bn_50k.top3000.txt` = first 3,000 lines of `content/2018/bn/bn_50k.txt`) by Hermit Dave
  (<https://github.com/hermitdave/FrequencyWords>), built from the OpenSubtitles corpus
  (<https://opus.nlpl.eu/OpenSubtitles2018.php>). Content licence: **CC BY-SA 4.0**
  (<https://creativecommons.org/licenses/by-sa/4.0/>); code: MIT.
  *Changes made:* tokens were normalised (য় ড় ঢ় forms), non-Bangla tokens, punctuation (।), numbers and words that cannot be typed on the
  Bijoy layout were skipped, and the first 500 remaining words were kept in their original rank order
  (`scripts/build-common-words.mjs`). `src/data/common-words.js` and `data-source/bn_50k.top3000.txt` are adaptations of that
  dataset and are therefore shared under **CC BY-SA 4.0** as well.

The in-app Words tab shows the attribution for the selected language whenever "Common words" is open.

## Built-in passages
Rabindranath Tagore, *Kabuliwala* (d. 1941), Jane Austen, Abraham Lincoln and Charles Dickens – all public domain.

## Key sounds
Generated live with the Web Audio API (oscillators + filtered noise). No audio files or recordings are used or shipped.

## Fonts and logo
The interface loads **Hind Siliguri** and **Space Mono** from Google Fonts; the same two typefaces (SIL Open Font License 1.1) were used to
convert the wordmark in `public/logo*.svg` to outlines (`brand/fonts`, `brand/build_logo.py`). The Lekhoni logo mark was created for this project.

## Avro Phonetic rules
`src/data/avro-patterns.js` contains the Avro Phonetic rule data (289 patterns, vowel/consonant/case-sensitive sets) extracted unchanged (re-formatted) from the **AvroPad / Avro.Phonetic**
JavaScript library by **OmicronLab** (<https://github.com/omicronlab/avro-pad>, Avro Keyboard – <https://www.omicronlab.com>). It is licensed under the **Mozilla Public License 1.1**
(full text: `licenses/MPL-1.1.txt`); that file remains under the MPL and its source is the repository above (`scripts/build-avro-data.py` regenerates it). The matching algorithm in `src/lib/avro.js`
is a new implementation of the library's published behaviour. "Avro" and "Avro Keyboard" are names of OmicronLab's software; Lekhoni is not affiliated with or endorsed by OmicronLab.
