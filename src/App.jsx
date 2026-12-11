import React, { useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import StatsBar from './components/StatsBar.jsx';
import TypingArea from './components/TypingArea.jsx';
import Keyboard from './components/Keyboard.jsx';
import Results from './components/Results.jsx';
import CustomPanel from './components/CustomPanel.jsx';
import History from './components/History.jsx';
import Totals from './components/Totals.jsx';
import WordsPanel from './components/WordsPanel.jsx';
import ViewTabs from './components/ViewTabs.jsx';
import Insights from './components/Insights.jsx';
import Awards, { Toasts } from './components/Awards.jsx';
import ExamPanel from './components/ExamPanel.jsx';
import ExamReport from './components/ExamReport.jsx';
import DataCard from './components/DataCard.jsx';
import Guide from './components/Guide.jsx';
import { avroConvert, avroSupported, avroHint } from './lib/avro.js';
import useKeyStats from './hooks/useKeyStats.js';
import useAchievements from './hooks/useAchievements.js';
import { streaks } from './lib/goal.js';
import { weakKeys } from './lib/insights.js';
import { isBn } from './lib/text.js';
import { buildExamText, wordStats, gradeExam, EXAM_DEFAULTS } from './lib/exam.js';
import { DailyStrip, DailyStats } from './components/DailyGoal.jsx';
import useDailyGoal from './hooks/useDailyGoal.js';
import { buildWords } from './lib/words.js';
import { EMPTY_TOTALS, addTotals } from './lib/stats.js';
import { Icon } from './components/ui.jsx';
import usePersisted from './hooks/usePersisted.js';
import useTypingEngine from './hooks/useTypingEngine.js';
import { TEXTS } from './data/texts.js';
import { prepare, detectLang, clean } from './lib/text.js';
import { hintFor } from './lib/layouts.js';
import { makeDrill, makeWeakDrill } from './lib/generators.js';
import { I18nProvider, makeT, APP_TITLE } from './lib/i18n.jsx';

const DEFAULTS = { mode: 'sample', lang: 'bn', passage: 0, secs: 300, level: 'home', theme: 'auto', kb: true, tw: { bn: 25, en: 30 }, applied: '', activeId: null,
  sound: 'off', goal: 15, wmode: 'len', wlens: [4], wtop: 100,
  view: 'type', exam: EXAM_DEFAULTS, bnLayout: 'bijoy', passageSaved: null };

/** Remounts the whole app after a backup restore / reset so every hook re-reads storage. */
export default function App() {
  const [epoch, setEpoch] = useState(0);
  return <Shell key={epoch} onData={() => setEpoch((e) => e + 1)} />;
}

function Shell({ onData }) {
  const [cfg, setCfg] = usePersisted('bt-cfg-v4', DEFAULTS);
  const [hist, setHist] = usePersisted('bt-hist-v4', []);
  const [totals, setTotals] = usePersisted('bt-totals-v5', EMPTY_TOTALS);
  const [saved, setSaved] = usePersisted('bt-saved-v4', []);
  const [exams, setExams] = usePersisted('bt-exams-v7', []);
  const [lastExam, setLastExam] = useState(null);
  const keyStats = useKeyStats();
  const statsRef = useRef(keyStats.stats); statsRef.current = keyStats.stats;
  const [seed, setSeed] = useState(0);          // bump = new random drill text
  const [editing, setEditing] = useState(false);
  const up = (p) => setCfg((c) => ({ ...c, ...p }));
  const { mode, lang, view } = cfg;
  const examMode = mode === 'exam';
  const t = makeT(lang);                        // UI language = selected language

  const passage = TEXTS[lang][cfg.passage] || TEXTS[lang][0];
  const savedSel = mode === 'sample' && cfg.passageSaved ? saved.find((x) => x.id === cfg.passageSaved) : null;   // a custom passage picked from the dropdown
  // Words tab: a fresh shuffle every time `seed` changes (Try again), each word exactly once
  const wordsInfo = useMemo(
    () => (mode === 'words' ? buildWords({ lang, kind: cfg.wmode, lens: cfg.wlens, top: cfg.wtop, saved }) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode, lang, cfg.wmode, cfg.wlens, cfg.wtop, saved, seed]);
  const raw = useMemo(() => {
    if (mode === 'custom') return cfg.applied;
    if (mode === 'drill') {
      if (cfg.level !== 'weak') return makeDrill(lang, cfg.level);
      const mine = Object.fromEntries(Object.entries(statsRef.current).filter(([ch]) => (lang === 'bn') === isBn(ch[0])));   // snapshot: never changes mid-test
      return makeWeakDrill(lang, weakKeys(mine, 8).flatMap((r) => [...r.ch]));
    }
    if (mode === 'exam') return buildExamText(lang, saved, cfg.exam.secs);
    if (mode === 'words') return wordsInfo.text;
    return savedSel ? savedSel.text : passage.text;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, lang, cfg.applied, cfg.level, cfg.passage, savedSel, seed, wordsInfo, cfg.exam.secs]);
  const cleaned = useMemo(() => clean(raw), [raw]);
  const tl = mode === 'custom' || savedSel ? detectLang(cleaned) : lang;      // language of the text being typed (decides layout)
  // Avro Phonetic: only for Bangla text that Avro can really type; otherwise Bijoy is used (and a note is shown)
  const wantAvro = cfg.bnLayout === 'avro' && tl === 'bn' && !!cleaned;
  const avroOk = useMemo(() => wantAvro && avroSupported(cleaned), [wantAvro, cleaned]);
  const useAvro = wantAvro && avroOk;
  const P = useMemo(() => prepare(raw, { avro: useAvro }), [raw, useAvro]);
  const target = cfg.tw[tl];
  const needsText = mode === 'custom' && (editing || !cfg.applied);

  const goal = useDailyGoal(cfg.goal);
  const wordsTitle = cfg.wmode === 'common' ? t('wd.hist.top', { n: cfg.wtop }) : t('wd.hist.len', { l: cfg.wlens.join(', ') });

  const eng = useTypingEngine({
    keys: P.keys, secs: examMode ? cfg.exam.secs : cfg.secs, paused: needsText || view !== 'type', sound: cfg.sound, onActivity: goal.tick, onKeyStat: useAvro ? undefined : keyStats.record, convert: useAvro ? avroConvert : undefined,
    noBackspace: examMode && cfg.exam.strict, lockRestart: examMode,
    onComplete: ({ typed, ...r }) => {
      goal.flush(); keyStats.flush();
      let pass = r.net >= target;
      if (examMode) {
        const ws = wordStats(typed, P.keys), g = gradeExam(r, target, cfg.exam.acc); pass = g.pass;
        const rec = { ts: Date.now(), lang: tl, secs: cfg.exam.secs, name: cfg.exam.name.trim(), strict: cfg.exam.strict, net: r.net, gross: r.gross, acc: r.acc, mistakes: r.mistakes, words: ws.words, correct: ws.correct, wrong: ws.wrong, passWpm: target, minAcc: cfg.exam.acc, wpmOk: g.wpmOk, accOk: g.accOk, pass: g.pass };
        setExams((e) => [rec, ...e].slice(0, 20)); setLastExam(rec);
      }
      if (r.completed) setTotals((o) => addTotals(o, r, tl, pass));
      setHist((h) => [{
      ...r, tl, mode, pass, ts: Date.now(),
      pid: mode === 'custom' ? cfg.activeId : savedSel ? savedSel.id : null,
      title: examMode ? t('src.exam') + ' · ' + t('ex.min', { n: cfg.exam.secs / 60 }) : mode === 'words' ? wordsTitle : mode === 'sample' ? (savedSel ? savedSel.title : passage.title) : mode === 'custom' ? ((saved.find((s) => s.id === cfg.activeId) || {}).title || '') : '',
    }, ...h].slice(0, 100));
    },
  });

  const streak = useMemo(() => streaks(goal.days, goal.today), [goal.days, goal.today]);
  const ach = useAchievements({ totals, days: goal.days, hist, exams, streak });
  const examLocked = examMode && eng.status === 'running';

  useEffect(() => {
    const d = document.documentElement;
    if (cfg.theme === 'auto') d.removeAttribute('data-theme'); else d.setAttribute('data-theme', cfg.theme);
  }, [cfg.theme]);
  useEffect(() => { document.documentElement.lang = lang; document.title = APP_TITLE[lang]; }, [lang]);

  const done = eng.status === 'done' && eng.result;
  const avroH = useAvro && !examMode && !done && !needsText && view === 'type' ? avroHint(P.keys, eng.typed, eng.buffer) : null;
  const hint = cfg.kb && !done && !needsText ? (useAvro ? (avroH && !avroH.backspace ? hintFor(avroH.next, 0) : null) : hintFor(P.keys, eng.typed.length)) : null;
  // new text / reshuffle. Also resets explicitly: a reshuffle can (rarely) give identical text, and the engine only resets on a text change.
  const newText = () => { setSeed((s) => s + 1); eng.reset(); };
  const nextPassage = () => (mode === 'sample' ? up({ passage: (cfg.passage + 1) % TEXTS[lang].length }) : newText());
  // best score / run count per saved passage
  const stats = useMemo(() => {
    const m = {};
    hist.forEach((x) => { if (x.pid) { const o = m[x.pid] || (m[x.pid] = { best: 0, runs: 0 }); o.best = Math.max(o.best, x.net); o.runs++; } });
    return m;
  }, [hist]);
  const saveText = (title, text) => {
    const c = clean(text); if (!c) return;
    const old = saved.find((s) => s.text === c);
    if (old) { setSaved((l) => l.map((s) => (s.id === old.id ? { ...s, title: title.trim() || s.title } : s))); return; }
    setSaved((l) => [{ id: Date.now().toString(36), title: title.trim() || (c.length > 32 ? c.slice(0, 32) + '…' : c), text: c, ts: Date.now() }, ...l]);
  };
  const applyText = (text, id) => {
    const c = clean(text);
    const match = id || (saved.find((s) => s.text === c) || {}).id || null;
    up({ applied: c, activeId: match }); setEditing(false);
  };
  const emptyMsg = P.keys ? '' : mode === 'words' ? t('wd.none.len', { l: cfg.wmode === 'common' ? '—' : cfg.wlens.join(', ') }) : t('empty');
  const idleHint = t('hint.idle') + (tl === 'bn' ? ' · ' + t('hint.bijoy') : '');

  const hintOn = cfg.kb && !examMode && !done && !needsText && view === 'type';
  const practiceWeak = (/* chars come from the same stats snapshot used by the drill */) => { up({ mode: 'drill', level: 'weak', view: 'type' }); newText(); };

  return (
    <I18nProvider lang={lang}>
      <Header cfg={cfg} up={up} tl={tl} onNew={newText} saved={saved} />
      <main className="main">
        <ViewTabs view={view} onChange={(v) => { keyStats.flush(); goal.flush(); up({ view: v }); }} />

        {view === 'type' && (
          <>
            {cfg.goal > 0 && <DailyStrip ms={goal.todayMs} goal={cfg.goal} />}
            {mode === 'words' && <WordsPanel cfg={cfg} up={up} size={wordsInfo.size} onTry={newText} />}
            {examMode && !done && eng.status !== 'running' && <ExamPanel cfg={cfg} up={up} exams={exams} lang={lang} />}
            {needsText && (
              <CustomPanel initial={cfg.applied} canCancel={!!cfg.applied} saved={saved} stats={stats}
                onApply={applyText} onSave={saveText} onDelete={(id) => setSaved((l) => l.filter((s) => s.id !== id))} onCancel={() => setEditing(false)} />
            )}

            {done && examMode && lastExam ? (
              <ExamReport rec={lastExam} onAgain={newText} />
            ) : done ? (
              <Results r={eng.result} target={target} lang={tl} canNew={mode !== 'custom'} onRetry={mode === 'words' ? newText : eng.reset} onNew={nextPassage} />
            ) : (
              <section className="card stage" data-t={t('w.typing')}>
                <StatsBar secs={examMode ? cfg.exam.secs : cfg.secs} elapsed={eng.elapsed} wpm={eng.wpm} acc={eng.acc} pct={P.keys ? Math.min(100, Math.round((100 * eng.typed.length) / P.keys.length)) : 0} onRestart={examLocked ? () => {} : eng.reset} />
                <TypingArea clusters={P.clusters} typed={eng.typed} status={eng.status} empty={emptyMsg} />
                <div className="hintbar">
                  <span>{examLocked ? t('ex.locked') : eng.status === 'idle' ? (examMode ? t('ex.start') : idleHint) : t('hint.run')}</span>
                  {avroH && <b className={'avh' + (avroH.backspace ? ' bs' : '')}>{avroH.backspace ? t('av.bs') : t('av.hint', { w: avroH.word, l: avroH.latin })}</b>}
                  {wantAvro && !avroOk && !examMode && <b className="avh bs">{t('av.fallback')}</b>}
                  {mode === 'custom' && !needsText && <button type="button" className="link" onClick={() => setEditing(true)}><Icon name="edit" size={14} /> {t('c.open')}</button>}
                  {mode !== 'custom' && !examLocked && <button type="button" className="link" onMouseDown={(e) => e.preventDefault()} onClick={nextPassage}>{mode === 'sample' ? t('next.passage') : mode === 'words' ? t('wd.try') : t('new.words')}</button>}
                  {mode === 'sample' && <span className="src">{savedSel ? savedSel.title + ' · ' + t('dd.cust') : passage.title + ' · ' + passage.author}</span>}
                </div>
              </section>
            )}

            {hintOn && (
              <section className="card kcard" data-t={t('w.keys') + ' · ' + (useAvro ? 'AVRO' : tl === 'bn' ? 'BIJOY' : 'QWERTY')}>
                <Keyboard layout={tl === 'bn' && !useAvro ? 'bijoy' : 'qwerty'} hint={hint} />
              </section>
            )}

            <Totals tot={totals} onReset={() => setTotals(EMPTY_TOTALS)} />
            <DailyStats days={goal.days} today={goal.today} todayMs={goal.todayMs} goal={cfg.goal} />
            <History items={hist} onClear={() => setHist([])} />
          </>
        )}

        {view === 'insights' && (
          <Insights hist={hist} days={goal.days} today={goal.today} lang={lang} target={cfg.tw[lang]} streak={streak}
            keyStats={keyStats.stats} onPractice={practiceWeak} onResetKeys={keyStats.reset} />
        )}
        {view === 'guide' && <Guide cfg={cfg} />}
        {view === 'awards' && <Awards have={ach.have} streak={streak} days={goal.days} today={goal.today} lang={lang} />}
        {view === 'data' && (
          <DataCard hist={hist} savedCount={saved.length} dayCount={Object.keys(goal.days).length}
            beforeExport={() => { goal.flush(); keyStats.flush(); }} onChanged={onData} />
        )}

        <footer className="foot">{t('foot')}</footer>
      </main>
      <Toasts items={ach.toasts} lang={lang} onClose={ach.dismiss} />
    </I18nProvider>
  );
}
