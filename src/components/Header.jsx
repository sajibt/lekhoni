import React from 'react';
import { Seg } from './ui.jsx';
import Logo from './Logo.jsx';
import Dropdown from './Dropdown.jsx';
import SettingsMenu from './SettingsMenu.jsx';
import { TEXTS } from '../data/texts.js';
import { LEVELS } from '../lib/generators.js';
import { LANG_NAME, useT } from '../lib/i18n.jsx';
import { detectLang } from '../lib/text.js';

const TIMES = [60, 120, 180, 300, 600, 0];

/** ONE top bar: brand | text source tabs + passage/key-set dropdown | language, time | settings popover. */
export default function Header({ cfg, up, tl, onNew, saved = [] }) {
  const t = useT();
  return (
    <header className="top">
      <div className="topbar">
        <div className="brand"><Logo size={36} /><span className="bn-name">{t('brand')}<small>{t('brand.sub')}</small></span></div>

        <nav className="nav">
          <Seg label="Text source" value={cfg.mode} onChange={(mode) => up({ mode })}
            options={[['sample', t('src.sample')], ['custom', t('src.custom')], ['drill', t('src.drill')], ['words', t('src.words')], ['exam', t('src.exam')]]} />
          {cfg.mode === 'sample' && (
            <Dropdown className="ctx" label={t('src.sample')}
              value={cfg.passageSaved && saved.some((x) => x.id === cfg.passageSaved) ? 's:' + cfg.passageSaved : 'b' + cfg.passage}
              onChange={(v) => (v[0] === 's' ? up({ passageSaved: v.slice(2) }) : up({ passageSaved: null, passage: +v.slice(1) }))}
              sections={[
                { key: 'builtin', label: t('dd.builtin'), options: TEXTS[cfg.lang].map((p, i) => ['b' + i, p.title]) },
                { key: 'custom', label: t('dd.custom', { n: saved.length }), limit: 3, more: t('dd.more', { n: Math.max(0, saved.length - 3) }), less: t('dd.less'),
                  empty: t('dd.nocustom'), footer: { label: t('dd.new'), onClick: () => up({ mode: 'custom' }) },
                  options: saved.map((x) => ['s:' + x.id, x.title, t('name.' + detectLang(x.text))]) },
              ]} />
          )}
          {cfg.mode === 'drill' && (
            <Dropdown className="ctx" label={t('lv.label')} value={cfg.level} onChange={(level) => { up({ level }); onNew(); }}
              options={LEVELS.map((v) => [v, t('lv.' + v)])} />
          )}
        </nav>

        <div className="sp" />

        <div className="right">
          <Seg label="Language" value={cfg.lang} onChange={(lang) => up({ lang })} options={[['bn', LANG_NAME.bn], ['en', LANG_NAME.en]]} />
          {(cfg.lang === 'bn' || cfg.mode === 'custom') && (
            <Seg label={t('lay.title')} value={cfg.bnLayout} onChange={(bnLayout) => up({ bnLayout })} options={[['bijoy', t('lay.bijoy')], ['avro', t('lay.avro')]]} />
          )}
          {cfg.mode !== 'exam' && <Dropdown label="Time limit" value={cfg.secs} onChange={(v) => up({ secs: +v })} options={TIMES.map((v) => [v, t('time.' + v)])} />}
        </div>

        <SettingsMenu cfg={cfg} up={up} tl={tl} />
      </div>
    </header>
  );
}
