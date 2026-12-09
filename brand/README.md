# Brand sources
* `build_logo.py` – draws the Lekhoni mark and the outlined wordmark → writes the SVGs into `../public/`
  (`pip install uharfbuzz fonttools`; run from this folder).
* `render-icons.cjs` – turns the SVGs into PNG icons (`npm i sharp`, then `node render-icons.cjs`; the .ico is three of those PNGs packed together).
* `fonts/` – Hind Siliguri Bold and Space Mono Bold (SIL OFL 1.1), used only to convert the wordmark to outlines.
