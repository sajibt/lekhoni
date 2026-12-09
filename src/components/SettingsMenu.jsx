import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import usePopover from '../hooks/usePopover.js';
import { Seg, Icon } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';
import { SOUNDS, previewSound, previewError } from '../lib/sounds.js';
import { GOAL_PRESETS } from '../lib/goal.js';

/** Settings popover on the top bar: target WPM, keyboard guide, theme. Add new settings here. */
export default function SettingsMenu({ cfg, up, tl }) {
  const t = useT();
  const { open, setOpen, pos, btn, pop, show } = usePopover();
  const [custom, setCustom] = useState(cfg.goal && !GOAL_PRESETS.includes(cfg.goal) ? String(cfg.goal) : '');
  const chip = (on, onClick, label, title) => (
    <button key={label} type="button" className={'chip' + (on ? ' on' : '')} aria-pressed={on} title={title} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>{label}</button>
  );
  return (
    <>
      <button type="button" ref={btn} className={'ib gear' + (open ? ' on' : '')} aria-label={t('set.title')} title={t('set.title')} aria-haspopup="dialog" aria-expanded={open}
        onMouseDown={(e) => e.preventDefault()} onClick={() => (open ? setOpen(false) : show(340, true))}>
        <Icon name="sliders" />
      </button>
      {open && createPortal(
        <div className="dd-pop set" role="dialog" aria-label={t('set.title')} ref={pop} data-nokeys="" style={{ left: pos.l, top: pos.t, width: 340 }}>
          <div className="set-t">{t('set.title')}</div>
          <label className="srow"><span>{t('target')}</span>
            <span className="tw">
              <input type="number" min="1" max="150" value={cfg.tw[tl]} aria-label={t('target.tip')}
                onChange={(e) => up({ tw: { ...cfg.tw, [tl]: Math.max(0, +e.target.value || 0) } })}
                onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }} />
              <span>WPM · {t('name.' + tl)}</span>
            </span>
          </label>
          <div className="srow"><span>{t('kb')}</span>
            <Seg label={t('kb')} value={cfg.kb ? 'on' : 'off'} onChange={(v) => up({ kb: v === 'on' })} options={[['on', t('set.on')], ['off', t('set.off')]]} />
          </div>
          <div className="srow"><span>{t('set.theme')}</span>
            <Seg label={t('set.theme')} value={cfg.theme} onChange={(theme) => up({ theme })} options={['auto', 'light', 'dark'].map((v) => [v, t('theme.' + v)])} />
          </div>
          <div className="srow col"><span>{t('snd.title')}</span>
            <div className="chips">
              {SOUNDS.map((v) => chip(cfg.sound === v, () => { up({ sound: v }); previewSound(v); }, (cfg.sound === v ? '■ ' : '') + t('snd.' + v), v === 'off' ? undefined : t('snd.d.' + v)))}
            </div>
            <span className="note2">{t('snd.note')} <button type="button" className="link" disabled={cfg.sound === 'off'} onMouseDown={(e) => e.preventDefault()} onClick={() => previewError(cfg.sound)}>▶ {t('snd.err')}</button></span>
          </div>
          <div className="srow col"><span>{t('goal.title')}</span>
            <div className="chips">
              {chip(!cfg.goal, () => up({ goal: 0 }), (!cfg.goal ? '■ ' : '') + t('goal.off'))}
              {GOAL_PRESETS.map((m) => chip(cfg.goal === m, () => { up({ goal: m }); setCustom(''); }, (cfg.goal === m ? '■ ' : '') + m))}
            </div>
            <label className="tw"><span>{t('goal.custom')}</span>
              <input type="number" min="1" max="600" value={custom} placeholder="25" aria-label={t('goal.custom')}
                onChange={(e) => { setCustom(e.target.value); const v = Math.floor(+e.target.value); if (v >= 1) up({ goal: Math.min(600, v) }); }}
                onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }} />
            </label>
          </div>
        </div>, document.body)}
    </>
  );
}
