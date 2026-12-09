import React from 'react';
import { Seg } from './ui.jsx';
import { LENGTHS, TOPS } from '../lib/words.js';
import { useT } from '../lib/i18n.jsx';

/** Words tab controls: word-length practice (2–8) or fixed common-word lists (Top 100/200/500). */
export default function WordsPanel({ cfg, up, size, onTry }) {
  const t = useT();
  const toggle = (L) => {
    const s = new Set(cfg.wlens);
    if (s.has(L)) { if (s.size > 1) s.delete(L); } else s.add(L);       // at least one length stays selected
    up({ wlens: [...s].sort((a, b) => a - b) });
  };
  return (
    <section className="card wpanel" data-t={t('w.words')}>
      <div className="wrow">
        <span className="wl">{t('wd.mode')}</span>
        <Seg label={t('wd.mode')} value={cfg.wmode} onChange={(wmode) => up({ wmode })} options={[['len', t('wd.bylen')], ['common', t('wd.common')]]} />
      </div>

      {cfg.wmode === 'len' ? (
        <div className="wrow">
          <span className="wl">{t('wd.lens')}</span>
          <div className="chips">
            {LENGTHS.map((L) => (
              <button key={L} type="button" className={'chip' + (cfg.wlens.includes(L) ? ' on' : '')} aria-pressed={cfg.wlens.includes(L)}
                onMouseDown={(e) => e.preventDefault()} onClick={() => toggle(L)}>{L}</button>
            ))}
          </div>
        </div>
      ) : (
        <div className="wrow">
          <span className="wl">{t('wd.list')}</span>
          <Seg label={t('wd.list')} value={String(cfg.wtop)} onChange={(v) => up({ wtop: +v })} options={TOPS.map((n) => [String(n), t('wd.top', { n })])} />
        </div>
      )}

      <div className="wrow">
        <b className="found">{t('wd.found', { n: size })}</b>
        <button type="button" className="btn sm" onMouseDown={(e) => e.preventDefault()} onClick={onTry}>{t('wd.try')}</button>
      </div>

      <p className="muted">{cfg.lang === 'bn' ? t('wd.rule.bn') : t('wd.rule.en')}</p>
      <p className="muted">{t('wd.tip')}</p>
      {cfg.wmode === 'common' && (
        <p className="attr">
          {cfg.lang === 'bn' ? (
            <>Bangla list: <a href="https://github.com/hermitdave/FrequencyWords" target="_blank" rel="noreferrer">FrequencyWords</a> by Hermit Dave (from OpenSubtitles), licensed{' '}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. Adapted: only pure, typable Bangla words kept, rank order preserved.</>
          ) : (
            <>English list: <a href="https://github.com/first20hours/google-10000-english" target="_blank" rel="noreferrer">Google 10,000 English words</a> (first20hours), derived from the Google Web Trillion Word Corpus
              (distributed by the LDC, compiled by Peter Norvig, MIT). Educational / personal use.</>
          )}
        </p>
      )}
    </section>
  );
}
