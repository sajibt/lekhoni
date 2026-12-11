import React, { useState } from 'react';
import { Seg } from './ui.jsx';
import Keyboard from './Keyboard.jsx';
import { AV_VOWELS, AV_CONS, AV_SPECIAL, AV_WORDS } from '../data/avro-guide.js';
import { useT } from '../lib/i18n.jsx';

const MARK = /^[\u0981-\u0983\u09BC-\u09CD\u09D7]/;
const bn = (x) => (MARK.test(x) ? '\u25CC' + x : x);
const Pairs = ({ items }) => <div className="pairs">{items.map(([r, b]) => <div key={r}><kbd>{r}</kbd><span>{bn(b)}</span></div>)}</div>;

/** Guide page: Avro Phonetic official rules (verified against the engine in tests) and Bijoy layout rules. */
export default function Guide({ cfg }) {
  const t = useT();
  const [which, setWhich] = useState(cfg.bnLayout);
  return (
    <section className="card guide" data-t={t('w.guide')}>
      <div className="wrow"><span className="wl">{t('g.pick')}</span>
        <Seg label={t('g.pick')} value={which} onChange={setWhich} options={[['bijoy', t('lay.bijoy')], ['avro', t('lay.avro')]]} /></div>

      {which === 'avro' ? (
        <>
          <h3>{t('g.avro.t')}</h3>
          <ul className="rules">{[1, 2, 3, 4, 5, 6].map((i) => <li key={i}>{t('ar.' + i)}</li>)}</ul>
          <h4>{t('g.vowels')}</h4>
          <div className="tblw"><table className="vt"><thead><tr><th>Avro</th><th>{t('g.v.ind')}</th><th>{t('g.v.kar')}</th></tr></thead>
            <tbody>{AV_VOWELS.map(([r, a, k]) => <tr key={r}><td><kbd>{r}</kbd></td><td>{a}</td><td>{bn(k)}</td></tr>)}</tbody></table></div>
          <h4>{t('g.cons')}</h4><Pairs items={AV_CONS} />
          <h4>{t('g.conj')}</h4><Pairs items={AV_SPECIAL} />
          <h4>{t('g.words')}</h4><Pairs items={AV_WORDS} />
          <p className="attr">{t('g.credit')}</p>
        </>
      ) : (
        <>
          <h3>{t('g.bijoy.t')}</h3>
          <ul className="rules">{[1, 2, 3].map((i) => <li key={i}>{t('br.' + i)}</li>)}</ul>
          <Keyboard layout="bijoy" />
        </>
      )}
    </section>
  );
}
