<p align="center"><img src="public/logo.svg" alt="লেখনী · Lekhoni" height="96"></p>

# লেখনী · Lekhoni

*লেখনী* (Lekhoni) means "pen / writing instrument". A Bangla (Bijoy layout) and English typing test for government job exams.

Typing-test practice for Bangladesh government job exams. React + Vite, no backend.

* Bangla is typed on the **Bijoy (Unicode) layout, forced by physical key** – the OS keyboard language does not matter.
* English uses normal QWERTY. The on-screen keyboard switches layout with the language (Bijoy labels / a-b-c-d labels).
* Mixed Bangla + English text works: the layout is chosen per character.
* Retro monochrome "paper & ink" look (light and dark), block cursor, window title bars. Colours are tokens at the top of `styles/app.css`; there is ONE muted accent colour (`--ac`, mustard – always used as a fill behind dark ink) – change it there.
* Custom text can be **saved to a list** and re-practised any time; each saved text remembers your best WPM and run count.
* **Totals** (lifetime) count ONLY fully finished tests – restarted, abandoned and timed-out (half-finished) ones are never added. Stored separately from history, so clearing history keeps them.
* History keeps the last 100 tests, shows the last 10 with average Net/Gross WPM, accuracy, mistakes, best and a bar trend.
* Sources: built-in public-domain passages (Tagore – *Kabuliwala*; Austen, Lincoln, Dickens), your own pasted text, or keybr-style drills.

## Run
```bash
npm install
npm run dev            # http://localhost:5173
npm run build          # -> dist/index.html (ONE self-contained file, opens offline by double-click)
npm run check:avro     # Avro Phonetic: official examples, every built-in word round-trips, hint-driven typing, guide entries
npm run check:pro      # streaks, weak keys, trends, exam grading, achievements, backup/CSV
npm run check:features # words extraction/lists, daily-goal maths and key-sound logic (Web Audio mocked)
npm run verify:layout  # checks our Bijoy map against key sequences documented by public Bijoy guides
npm run check:texts    # verifies every built-in text/drill is typable key-for-key on the layouts
```
`vite-plugin-singlefile` is what produces the single file; delete it from `vite.config.js` for a normal build.

## Structure
```
src/
  App.jsx                 state + page layout (settings, text selection, wiring)
  main.jsx                entry
  data/texts.js           built-in passages  ← add new passages here
  lib/
    i18n.jsx              UI strings (bn / en). UI language follows the language chosen in the header
    text.js               clean / normalise pasted text, split into clusters, Bijoy vowel expansion (IND table)
    layouts.js            BIJOY + QWERTY maps, next-key hint, keydown -> character (resolveKey)
    generators.js         random drill words (keybr style)
    stats.js              WPM / accuracy maths, time format
  hooks/
    useTypingEngine.js    keyboard listener, timer, backspace, completion
    usePersisted.js       localStorage-backed state
    usePopover.js         shared open/close/position logic for dropdowns + settings popover
  components/             Header (single top bar), SettingsMenu (settings popover), Dropdown (custom select), StatsBar, TypingArea, Keyboard, Results,
                          CustomPanel (paste + save + saved list), History (last 10 + averages), Totals (lifetime, finished only), Logo, ui
  styles/app.css          all styling, colour tokens at the top (light / dark)
scripts/check-texts.mjs   typability test
```

## Extending
* **New setting** – add a row to `components/SettingsMenu.jsx` (and a default in `DEFAULTS` in `App.jsx`).
* **New dropdown** – use `<Dropdown value options onChange label />`; never a native `<select>` (the popup is portalled and pauses typing while open).
* **Browser storage keys** – `bt-cfg-v4` (settings), `bt-hist-v4` (history), `bt-saved-v4` (saved passages), `bt-totals-v5` (lifetime totals). Bump the suffix if you change their shape.
* **New / changed UI text** – edit `src/lib/i18n.jsx` (add the key to BOTH `bn` and `en`).
* **New passage** – add `{ id, title, author, text }` to `src/data/texts.js`, then `npm run check:texts`.
* **Different Bijoy detail** – vowels such as আ ই এ ো are typed as key sequences (অ+া …); change the `IND` table in `lib/text.js`.
* **New layout** (e.g. Probhat, Avro) – add a map to `lib/layouts.js`, extend `resolveKey` / `hintFor`, and pass its name to `<Keyboard layout=…>`.
* **New stat or mode** – the engine (`useTypingEngine`) only needs `keys` (the exact text to type) and returns `typed`, `wpm`, `acc`, `result`.
* **Pass mark** – the target WPM boxes in the header are saved in the browser; defaults live in `DEFAULTS` in `App.jsx`.

## Notes
* Needs a physical keyboard (not designed for phone on-screen keyboards).
* Esc restarts, Backspace deletes a mistake, Ctrl+Backspace deletes a word, CapsLock acts like Shift on Bangla letters.
* Built-in Bangla text is from Rabindranath Tagore (d. 1941); English from Austen, Lincoln and Dickens – all public domain.

## Bijoy layout – how it was verified
`src/lib/layouts.js` was built from the official Bijoy Ekushe tutor keyboard (bijoyekushe.net.bd) and cross-checked
against several public Bijoy typing guides. `npm run verify:layout` replays 76 documented key sequences
(vowels, consonants, signs, reph, ্র/্য, conjuncts, sample words) through the same code the app uses.

Rules that matter in a typing test:
* অ = Shift+F, ও = X. Other independent vowels = **G (hasanta) + sign key**: আ = G,F · ই = G,D · ঈ = G,Shift+D · উ = G,S · ঊ = G,Shift+S · ঋ = G,A · এ = G,C · ঐ = G,Shift+C · ঔ = G,Shift+X.
* **Shift+A = রেফ (র্)** (typed before the consonant in Unicode mode, same as V then G). ৃ = A.
* ্র = Z, ্য = Shift+Z, । = Shift+G, ঁ = Shift+7, ং = Shift+Q, ড় = P, ঢ় = Shift+P, য় = Shift+W.
* Not cross-checkable (sources disagree): ৎ (\ on the official tutor page), ঃ (Shift+\), ৳ (Shift+4). Confirm against your exam keyboard and edit `BIJOY` if needed.

## Features added in v3 (all in addition to the existing modes)

### 1. Key sounds – Settings → *Key sound*
Off · Soft (low thock) · Clicky (sharp click) · Keybr (short tick) · Monkeytype (pop) · Typewriter (clack).
Picking one plays an instant preview and highlights it; the choice is saved (`cfg.sound`). A wrong key plays a lower-pitched
buzz (fundamental ≈ 90 Hz, below every key sound). **Off silences everything.** All sounds are synthesised in `src/lib/sounds.js`
with the Web Audio API – no audio files. To add a sound: add a profile to `PROFILES` and its name to `SOUNDS` (+ `snd.*` strings).

### 2. Words tab (4th tab next to Passage / Custom / Drill)
* **Word length** – pick any of 2…8 (multi-select, at least one stays on). Words come from the built-in passages **and your saved paragraphs**
  in the selected language, de-duplicated, shuffled, each shown once. English counts alphabetic letters; Bangla counts visible
  grapheme clusters (কো = 1, আমি = 2). Punctuation, quotes, commas, dashes, apostrophes, digits and the danda are ignored; extraction is
  Unicode-aware (`\p{Script=Latin}` for English, the Bengali block for Bangla).
* **Common words** – fixed ranked lists Top 100 / 200 / 500 (English: Google 10,000 list, Bangla: FrequencyWords). Ranking is preserved
  in `src/data/common-words.js`; the order is reshuffled every time. See `DATA-LICENSES.md`.
* *Try again (shuffle)* reshuffles; the test ends automatically when every word is typed; choose *No limit* for long lists.
* If no word matches (e.g. no 8-letter Bangla words) a helpful message is shown.
* Code: `lib/words.js`, `components/WordsPanel.jsx`, `data/common-words.js`.

### 3. Daily typing goal
* Settings → *Daily goal*: Off, 5, 10, 15, 20, 30, 45, 60 minutes or a custom number (1–600). Saved in `cfg.goal` (default 15).
* **Active typing time only**: the gap between two key presses counts unless it is longer than 5 s (`IDLE_MS` in `lib/goal.js`).
  Wrong keys and Backspace count as activity. Time is saved per local day (`bt-days-v6`) every 3 s, on tab hide/close and at midnight.
* The *Daily goal* strip on the Type page and the *Daily practice* card in the stats section show goal / done / left / % with a
  monochrome progress bar (ink stripes; solid mustard + ✓ when reached).
* Each day stores the goal that was active **that day**, so changing the goal never rewrites history. The day rolls over at local midnight.
  Previous days are listed in the *Daily practice* card (last 14). Turning the goal off keeps recording practice time.

## Brand & icons
The logo is a pen nib that has just written a line, with a block cursor ahead of it (pen + typing), in the app's ink-and-paper
style with one mustard accent. All files are in `public/`:

| File | Use |
|---|---|
| `logo.svg`, `logo-dark.svg` | horizontal lockup (mark + outlined **লেখনী** + LEKHONI), for light / dark backgrounds – text is converted to outlines, no font needed |
| `logo-mark.svg`, `logo-mark-dark.svg` | the square mark only |
| `favicon.svg` (+ inline copy in `index.html`), `favicon.ico`, `favicon-16/32/48.png` | browser tab icons |
| `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `site.webmanifest` | home-screen / PWA icons |
| `social-preview.png` | 1200×630 link preview |

In the app the mark is `src/components/Logo.jsx` (uses theme colours, so it flips in dark mode). To change the logo edit
`brand/build_logo.py` (`pip install uharfbuzz fonttools`, then `python3 build_logo.py` in `brand/`); fonts used for the outlined
wordmark are in `brand/fonts` (SIL OFL 1.1). Saved browser data keeps its old `bt-*` keys, so renaming did not reset anyone's progress.

## Features added in v4
The app now has four pages (tabs under the top bar): **Type** (everything above), **Insights**, **Awards**, **Data**.

### 1. Mock Exam (5th source tab: Passage · Custom · Drill · Words · **Exam**)
Exam conditions: fixed duration (3/5/10/15 min), pass WPM (the same per-language target as Settings), minimum accuracy %, optional **strict mode
(Backspace disabled)**, no keyboard guide, and Esc/restart is locked once you start. The text is a long shuffled mix of passages (built-in + saved)
so you cannot run out. At the end a printable **Exam report** is shown: candidate name, date, Net/Gross WPM, accuracy, words typed/correct/wrong,
and each requirement ✓/✗ (pass needs speed **and** accuracy). *Print / save PDF* uses the browser print dialog (only the report is printed).
Past exams are listed in the panel. Code: `lib/exam.js`, `components/ExamPanel.jsx`, `ExamReport.jsx`. It is a practice tool – not an official result.

### 2. Weak-key analytics + adaptive drill (Insights page)
Every key press records the expected key, whether it was right and the time since the previous key (`bt-keys-v7`). A key needs 8 presses before it is judged;
weakness = error rate + slowness vs the median. The **keyboard heatmap** (Bijoy or QWERTY) shades the weak keys and a table lists the worst eight.
*Practice weak keys* starts a Drill (level "Weak keys") whose words are built mostly from those keys; the text is a snapshot, it never changes while you type.
Code: `lib/insights.js`, `hooks/useKeyStats.js`, `makeWeakDrill` in `lib/generators.js`.

### 3. Progress charts (Insights page)
Summary cards (best, average of last 10, change vs the previous 10, tests, streak), Net-WPM and accuracy line charts (last 30 tests, with the target line)
and a 14-day practice bar chart (bars turn mustard when that day's own goal was met). Plain inline SVG – no chart library. Code: `components/Charts.jsx`, `Insights.jsx`.

### 4. Achievements + streak (Awards page)
18 achievements (tests finished, speed per language, 100% accuracy, bilingual, Words, goal, marathon, streaks of 3/7/30 days, exam passed …) with a toast when one unlocks
(the first check after opening is silent, so old progress unlocks quietly). **Streak** = consecutive days with at least 1 minute of active typing; today not yet practised keeps
yesterday's streak alive. Saved in `bt-ach-v7`. Code: `lib/achievements.js` (add a badge = add one object), `hooks/useAchievements.js`, `components/Awards.jsx`.

### 5. Backup, restore and CSV (Data page)
Download everything as one JSON file, restore it on another browser/device (validated before anything is replaced), download the test history as CSV (UTF-8 with BOM so Excel shows Bangla),
or delete all data (two-step confirm). After a restore/reset the app remounts itself, no page reload needed. Code: `lib/backup.js`, `components/DataCard.jsx`.

Browser storage keys: `bt-cfg-v4`, `bt-hist-v4`, `bt-totals-v5`, `bt-saved-v4`, `bt-days-v6`, `bt-keys-v7`, `bt-exams-v7`, `bt-ach-v7`.

## Features added in v5

### Avro Phonetic keyboard (switch next to the language switch: **Bijoy | Avro**)
Type Bangla with Roman letters exactly like Avro Keyboard (`ami banglay gan gai` → আমি বাংলায় গান গাই). The conversion follows the **official OmicronLab Avro rules**:
the 289 pattern rules (with their previous/next-letter conditions) are taken unchanged from the AvroPad library (`src/data/avro-patterns.js`, MPL 1.1 – see `licenses/` and `DATA-LICENSES.md`) and
`src/lib/avro.js` re-implements the matching algorithm. Reph is `rr` (dhorrmo → ধর্ম), capitals matter for `o i u d g j n r s t y z`, `o` or `` ` `` stops a conjunct (kot → কত).
* The target text is the Bangla text itself; your Roman keys are converted live and compared with it. A key counts as a mistake only when text *before the last 3 characters* is wrong (a key such as `k` may still become `kh`/`kkh`).
* **The test ends when the converted text matches exactly** (Backspace fixes a wrong letter); in a strict mock exam time-up ends it.
* The keyboard guide switches to QWERTY (labelled AVRO), highlights the next key and the hint line shows the current word and its Roman spelling (`অভ্র: আমার → amar`); *Backspace* is shown when you typed something that cannot lead to the target.
* Texts that Avro cannot type (Latin letters or ASCII digits inside Bangla) automatically use Bijoy and show a note.
* `npm run check:avro` proves that every Bangla word of the built-in passages and the Top-500 list can be typed with Avro and converts back exactly, and that typing the canonical spelling is never flagged as a mistake.

### Guide page (5th page tab)
Official Avro Phonetic rules (6 rules, vowel/sign table, consonants, conjunct and special rules, example words) and the Bijoy layout rules with the keyboard chart. Every entry shown is verified against the engine in `check:avro`.

### Custom passages inside the Passage dropdown
The Passage dropdown now has two sections: **BUILT-IN** and **CUSTOM (n)** – your saved passages. Only 3 custom items are shown; *Show more (n)* expands them into a compact scrollable area inside the dropdown (the page never jumps), *Show less* collapses it. Picking one loads it as a normal test (its runs and best WPM are tracked in the Custom tab's saved list); *＋ New custom text* jumps to the Custom tab.
