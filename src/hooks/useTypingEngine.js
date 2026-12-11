import { useCallback, useEffect, useRef, useState } from 'react';
import { resolveKey } from '../lib/layouts.js';
import { summarize } from '../lib/stats.js';
import { playKey } from '../lib/sounds.js';
import { SETTLE } from '../lib/avro.js';

/**
 * Typing engine. Listens to keydown on window (so no input box is needed) and keeps the typed
 * text as a list of "units" (one unit per key press) so Backspace removes exactly one key press.
 *
 * @param {string}  keys       exact sequence to type
 * @param {number}  secs       time limit in seconds (0 = unlimited)
 * @param {boolean} paused     ignore keys (e.g. while the custom-text editor is open)
 * @param {string}  sound      key-sound profile ('off' | 'soft' | ...)
 * @param {()=>void} onActivity called on every accepted key press (daily-goal tracking)
 * @param {(k:{exp:string,ok:boolean,ms:number})=>void} onKeyStat per-key analytics (expected key, correct?, ms since previous key)
 * @param {boolean} noBackspace exam strict mode: Backspace does nothing
 * @param {boolean} lockRestart exam mode: Esc cannot restart a running test
 * @param {(roman:string)=>string|null} convert Avro mode: turns the Roman keys typed so far into Bangla (null = Bijoy / direct typing)
 * @param {(r:object)=>void} onComplete  called once with the summary
 */
export default function useTypingEngine({ keys, secs, paused, sound, onActivity, onKeyStat, noBackspace, lockRestart, convert, onComplete }) {
  const S = useRef({ u: [], t0: 0, total: 0, wrong: 0, st: 'idle', last: 0 }).current;
  const P = useRef({});
  P.current = { keys, secs, paused, sound, onActivity, onKeyStat, noBackspace, lockRestart, convert, onComplete };
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [, bump] = useState(0);
  const rerender = () => bump((n) => n + 1);
  const setSt = (s) => { S.st = s; setStatus(s); };
  /** text produced so far (Bijoy: the keys themselves; Avro: Roman keys converted to Bangla) */
  const shown = () => { const j = S.u.join(''); return P.current.convert ? P.current.convert(j) : j; };

  const reset = useCallback(() => {
    S.u = []; S.t0 = 0; S.total = 0; S.wrong = 0; S.last = 0;
    setSt('idle'); setResult(null); rerender();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finish = (completed) => {
    if (S.st !== 'running') return;
    const { keys, secs, onComplete } = P.current;
    let elapsed = (performance.now() - S.t0) / 1000;
    if (secs && elapsed > secs) elapsed = secs;
    const typedStr = shown();
    const r = { ...summarize({ typed: typedStr, keys, total: S.total, wrong: S.wrong, elapsed }), completed, typed: typedStr };   // completed = reached the end of the text (not just time up)
    setResult(r); setSt('done');
    if (onComplete) onComplete(r);
  };

  useEffect(reset, [keys, secs, reset]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT' || e.isComposing) return;
      if (document.body.hasAttribute('data-dd-open')) return;                 // a custom dropdown is open
      if (e.target.closest && e.target.closest('[data-nokeys]')) return;
      const { keys, paused } = P.current;
      if (e.key === 'Escape') { if (!(P.current.lockRestart && S.st === 'running')) reset(); return; }
      if (paused || !keys || S.st === 'done') return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        if (P.current.noBackspace) return;
        if (!S.u.length) return;
        if (P.current.onActivity) P.current.onActivity();
        if (e.ctrlKey) {            // Ctrl+Backspace = delete word
          while (S.u.length && S.u[S.u.length - 1] === ' ') S.u.pop();
          while (S.u.length && S.u[S.u.length - 1] !== ' ') S.u.pop();
        } else S.u.pop();
        rerender(); return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (P.current.convert) {                                                   // ---- Avro Phonetic: keys are Roman letters
        const roman = e.code === 'Space' || e.key === ' ' ? ' ' : e.key && e.key.length === 1 ? e.key : '';
        if (!roman) return;
        e.preventDefault();
        if (tag === 'BUTTON') e.target.blur();
        if (S.st === 'idle') { S.t0 = performance.now(); setSt('running'); }
        S.u.push(roman); S.total++;
        const t = shown(), good = keys.startsWith(t.slice(0, Math.max(0, t.length - SETTLE)));
        if (!good) S.wrong++;
        playKey(P.current.sound, good);
        S.last = performance.now();
        if (P.current.onActivity) P.current.onActivity();
        if (t === keys) finish(true); else rerender();   // Avro finishes on an exact match only: a Roman key can still change the last characters, and one wrong key may add several
        return;
      }

      const typed = S.u.join('');
      const out = resolveKey(e, keys[typed.length]);
      if (!out) return;
      e.preventDefault();
      if (tag === 'BUTTON') e.target.blur();
      if (S.st === 'idle') { S.t0 = performance.now(); setSt('running'); }

      const ok = out === keys.substr(typed.length, out.length);
      S.u.push(out); S.total++;
      if (!ok) S.wrong++;
      playKey(P.current.sound, ok);
      const now = performance.now(), ms = S.last ? now - S.last : 0;
      S.last = now;
      if (P.current.onKeyStat) P.current.onKeyStat({ exp: keys.substr(typed.length, out.length), ok, ms });
      if (P.current.onActivity) P.current.onActivity();
      if (typed.length + out.length >= keys.length) finish(true); else rerender();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reset]);

  useEffect(() => {
    if (status !== 'running') return undefined;
    const id = setInterval(() => {
      rerender();
      if (P.current.secs && (performance.now() - S.t0) / 1000 >= P.current.secs) finish(false);
    }, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const typed = shown();
  const elapsed = S.st === 'running' ? (performance.now() - S.t0) / 1000 : 0;
  let ok = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === keys[i]) ok++;
  return {
    status, result, typed, elapsed, reset, buffer: S.u.join(''),
    wpm: elapsed > 2 ? Math.round(ok / 5 / (elapsed / 60)) : 0,
    acc: S.total ? Math.round((100 * (S.total - S.wrong)) / S.total) : 100,
  };
}
