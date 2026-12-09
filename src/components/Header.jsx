import React from 'react';
import { Seg } from './ui.jsx';
import Logo from './Logo.jsx';
import Dropdown from './Dropdown.jsx';
import SettingsMenu from './SettingsMenu.jsx';
import { TEXTS } from '../data/texts.js';
import { LEVELS } from '../lib/generators.js';
import { LANG_NAME, useT } from '../lib/i18n.jsx';

const TIMES = [60, 120, 180, 300, 600, 0];

/** ONE top bar: brand | text source tabs + passage/key-set dropdown | language, time | settings popover. */
export default function Header({ cfg, up, tl, onNew }) {
  const t = useT();
  return (
    <header className="top">
      <div className="topbar">
        <div className="brand"><Logo size={36} /><span className="bn-name">{t('brand')}<small>{t('brand.sub')}</small></span></div>

        <nav className="nav">
          <Seg label="Text source" value={cfg.mode} onChange={(mode) => up({ mode })}
            options={[['sample', t('src.sample')], ['custom', t('src.custom')], ['drill', t('src.drill')], ['words', t('src.words')], ['exam', t('src.exam')]]} />
          {cfg.mode === 'sample' && (
            <Dropdown className="ctx" label={t('src.sample')} value={String(cfg.passage)} onChange={(v) => up({ passage: +v })}
              options={TEXTS[cfg.lang].map((p, i) => [String(i), p.title])} />
          )}
          {cfg.mode === 'drill' && (
            <Dropdown className="ctx" label={t('lv.label')} value={cfg.level} onChange={(level) => { up({ level }); onNew(); }}
              options={LEVELS.map((v) => [v, t('lv.' + v)])} />
          )}
        </nav>

        <div className="sp" />

        <div className="right">
          <Seg label="Language" value={cfg.lang} onChange={(lang) => up({ lang })} options={[['bn', LANG_NAME.bn], ['en', LANG_NAME.en]]} />
          {cfg.mode !== 'exam' && <Dropdown label="Time limit" value={cfg.secs} onChange={(v) => up({ secs: +v })} options={TIMES.map((v) => [v, t('time.' + v)])} />}
        </div>

        <SettingsMenu cfg={cfg} up={up} tl={tl} />
      </div>
    </header>
  );
}
