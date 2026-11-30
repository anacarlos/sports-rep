"use client";

import { useState } from "react";

const W = 640, H = 240, PAD_T = 8, PAD_B = 24;

function path(pts: number[][]) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map((n) => n.toFixed(1))} ${c2.map((n) => n.toFixed(1))} ${p2.map((n) => n.toFixed(1))}`;
  }
  return d;
}

const gbpK = (n: number) => `£${Math.round(n / 1000).toLocaleString("en-GB")}k`;

/** Monthly revenue with a 6M/12M switch, crosshair tooltip, CSV export and a data table. */
export function RevenueChart({ revenue, months }: { revenue: number[]; months: string[] }) {
  const [range, setRange] = useState<6 | 12>(12);
  const [hi, setHi] = useState(-1);
  const vals = revenue.slice(-range);
  const mos = months.slice(-range);
  const step = 100000;
  const lo = Math.floor((Math.min(...revenue) * 0.9) / step) * step;
  const top = Math.ceil((Math.max(...revenue) * 1.05) / step) * step;
  const y = (v: number) => PAD_T + (1 - (v - lo) / (top - lo)) * (H - PAD_T - PAD_B);
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * W, y(v)]);
  const line = path(pts);
  const ticks = Array.from({ length: Math.round((top - lo) / step) + 1 }, (_, i) => top - i * step);
  const total = vals.reduce((a, b) => a + b, 0);

  return (
    <div className="chart-card" style={{ marginBottom: 14 }} data-reveal="">
      <div className="chart-card-head">
        <div>
          <h2 className="h-card">Revenue</h2>
          <p>Monthly · last {range} months · total £{total.toLocaleString("en-GB")}</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div className="segmented" role="group" aria-label="Time range">
            {([6, 12] as const).map((n) => (
              <button key={n} type="button" aria-pressed={range === n} onClick={() => { setRange(n); setHi(-1); }}>{n}M</button>
            ))}
          </div>
          <a className="btn btn-sm" href={`/api/export/revenue?range=${range}`} download>CSV</a>
        </div>
      </div>
      <div className="rev-chart" onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setHi(Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (vals.length - 1)));
      }} onMouseLeave={() => setHi(-1)}>
        {ticks.map((t) => (
          <div key={t} className="gridline" style={{ top: y(t) }}><span>{gbpK(t)}</span></div>
        ))}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img"
          aria-label={`Monthly revenue from ${mos[0]} (${gbpK(vals[0])}) to ${mos[mos.length - 1]} (${gbpK(vals[vals.length - 1])}).`}>
          <defs>
            <linearGradient id="inL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#C8917F" /><stop offset="1" stopColor="#8B8524" /></linearGradient>
            <linearGradient id="inF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8B6A2" stopOpacity=".35" /><stop offset="1" stopColor="#989752" stopOpacity="0" /></linearGradient>
          </defs>
          <path d={`${line} L${W},${H} L0,${H} Z`} fill="url(#inF)" />
          <path d={line} fill="none" stroke="url(#inL)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        </svg>
        {hi >= 0 && (
          <div aria-hidden="true">
            <div className="tip-line" style={{ left: `${(pts[hi][0] / W) * 100}%` }} />
            <div className="tip-dot" style={{ left: `${(pts[hi][0] / W) * 100}%`, top: pts[hi][1] }} />
            <div className="tip" style={{ left: `${(pts[hi][0] / W) * 100}%`, top: pts[hi][1], transform: hi > vals.length / 2 ? "translate(calc(-100% - 14px), -50%)" : "translate(14px, -50%)" }}>
              <small>{mos[hi]}</small><b>£{vals[hi].toLocaleString("en-GB")} revenue</b>
            </div>
          </div>
        )}
        <div className="months" aria-hidden="true">{mos.map((m) => <span key={m}>{m.split(" ")[0]}</span>)}</div>
      </div>
      <details className="table-toggle">
        <summary>Show data table</summary>
        <table className="data-table">
          <caption className="sr-only">Monthly revenue, last {range} months</caption>
          <thead><tr><th scope="col">Month</th><th scope="col" className="num">Revenue</th></tr></thead>
          <tbody>{vals.map((v, i) => <tr key={mos[i]}><th scope="row" style={{ fontWeight: 400 }}>{mos[i]}</th><td className="num">£{v.toLocaleString("en-GB")}</td></tr>)}</tbody>
        </table>
      </details>
    </div>
  );
}
