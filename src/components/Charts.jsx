import React from 'react';

const W = 560, H = 190, PAD = { l: 38, r: 12, t: 16, b: 24 };
const niceMax = (v) => Math.max(10, Math.ceil((v * 1.12) / 5) * 5);

/** Retro line chart (inline SVG, no library). points = numbers oldest -> newest; optional dashed target line. */
export function LineChart({ points, target, unit = '', label, targetLabel = 'target' }) {
  const n = points.length, hi = niceMax(Math.max(...points, target || 0)), lo = 0;
  const iw = W - PAD.l - PAD.r, ih = H - PAD.t - PAD.b;
  const x = (i) => PAD.l + (n < 2 ? iw / 2 : (i * iw) / (n - 1));
  const y = (v) => PAD.t + ih * (1 - (v - lo) / (hi - lo));
  const d = points.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {[0, 0.5, 1].map((f) => { const v = lo + (hi - lo) * f; return (
        <g key={f}><line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="grid" /><text x={PAD.l - 6} y={y(v) + 4} className="ax" textAnchor="end">{Math.round(v)}{unit}</text></g>
      ); })}
      {target > 0 && <g><line x1={PAD.l} x2={W - PAD.r} y1={y(target)} y2={y(target)} className="tgt" /><text x={W - PAD.r} y={y(target) - 4} className="ax" textAnchor="end">{targetLabel} {target}</text></g>}
      <path d={d} className="ln" />
      {points.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={i === n - 1 ? 5 : 3.2} className={i === n - 1 ? 'dot last' : 'dot'}><title>{v}{unit}</title></circle>)}
    </svg>
  );
}

/** Bars for the last N days. days = [{key, ms, goal}]. A bar turns mustard when that day's own goal was reached. */
export function BarChart({ days, label }) {
  const mins = days.map((d) => d.ms / 60000), hi = niceMax(Math.max(...mins, ...days.map((d) => d.goal || 0)));
  const iw = W - PAD.l - PAD.r, ih = H - PAD.t - PAD.b, bw = iw / days.length;
  const y = (v) => PAD.t + ih * (1 - v / hi);
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {[0, 0.5, 1].map((f) => <g key={f}><line x1={PAD.l} x2={W - PAD.r} y1={y(hi * f)} y2={y(hi * f)} className="grid" /><text x={PAD.l - 6} y={y(hi * f) + 4} className="ax" textAnchor="end">{Math.round(hi * f)}</text></g>)}
      {days.map((d, i) => {
        const m = mins[i], met = d.goal > 0 && d.ms >= d.goal * 60000, x0 = PAD.l + i * bw + bw * 0.14;
        return (
          <g key={d.key}>
            {m > 0 && <rect x={x0} y={y(m)} width={bw * 0.72} height={Math.max(2, y(0) - y(m))} className={met ? 'bar met' : 'bar'}><title>{d.key}: {Math.round(m * 10) / 10} min</title></rect>}
            {d.goal > 0 && <line x1={x0 - 2} x2={x0 + bw * 0.72 + 2} y1={y(d.goal)} y2={y(d.goal)} className="gt" />}
            <text x={x0 + bw * 0.36} y={H - 6} className="ax" textAnchor="middle">{d.key.slice(8)}</text>
          </g>
        );
      })}
    </svg>
  );
}
