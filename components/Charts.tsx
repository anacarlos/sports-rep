"use client";

import { useEffect, useRef, useState } from "react";

/** Render charts at their real pixel width so text stays 12px on every screen. */
function useWidth<T extends HTMLElement>(fallback = 640) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(260, Math.floor(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function niceMax(v: number) {
  if (v <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(v));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * pow;
}

const compact = (n: number) =>
  n >= 10000 ? new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 }).format(n) : n.toLocaleString("en-GB");

type Datum = { label: string; value: number; detail?: string };

function DataTable({ caption, data, valueHeader, format }: { caption: string; data: Datum[]; valueHeader: string; format: (n: number) => string }) {
  return (
    <details className="table-toggle">
      <summary>Show data table</summary>
      <div className="data-table-wrap">
        <table className="data-table">
          <caption className="sr-only">{caption}</caption>
          <thead><tr><th scope="col">Label</th><th scope="col" className="num">{valueHeader}</th></tr></thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.label}><th scope="row" style={{ fontWeight: 400 }}>{d.label}</th><td className="num">{format(d.value)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/* --------------------------------------------------------------------------
   Line chart: single series, area wash, crosshair + tooltip
   -------------------------------------------------------------------------- */
export function LineChart({ data, summary, valueHeader, unit = "" }: { data: Datum[]; summary: string; valueHeader: string; unit?: string }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const height = 260;
  const m = { top: 20, right: 44, bottom: 30, left: 44 };
  const iw = width - m.left - m.right;
  const ih = height - m.top - m.bottom;
  const max = niceMax(Math.max(...data.map((d) => d.value)) * 1.08);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const x = (i: number) => m.left + (data.length === 1 ? iw / 2 : (i / (data.length - 1)) * iw);
  const y = (v: number) => m.top + ih - (v / max) * ih;
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(" ");
  const area = `${line} L${x(data.length - 1)},${m.top + ih} L${x(0)},${m.top + ih} Z`;
  const last = data.length - 1;
  const showEvery = iw / data.length < 34 ? 2 : 1;
  const fmt = (n: number) => `${n.toLocaleString("en-GB")}${unit}`;

  function onMove(e: React.PointerEvent<SVGRectElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left;
    const i = Math.round((px / box.width) * (data.length - 1));
    setActive(Math.max(0, Math.min(data.length - 1, i)));
  }

  return (
    <div ref={ref} className="chart-wrap">
      <svg width={width} height={height} role="img" aria-label={summary}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid-line" x1={m.left} x2={width - m.right} y1={y(t)} y2={y(t)} />
            <text className="axis-text" x={m.left - 8} y={y(t)} dy="0.32em" textAnchor="end">{compact(t)}</text>
          </g>
        ))}
        {data.map((d, i) => (i % showEvery === 0 || i === last) && (
          <text key={d.label} className="axis-text" x={x(i)} y={height - 8} textAnchor="middle">{d.label}</text>
        ))}
        <path d={area} fill="var(--primary)" opacity={0.1} />
        <path d={line} fill="none" stroke="var(--primary)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {/* End marker + direct label */}
        <circle cx={x(last)} cy={y(data[last].value)} r={5} fill="var(--primary)" stroke="var(--surface)" strokeWidth={2} />
        <text className="value-text" x={x(last) + 9} y={y(data[last].value)} dy="0.32em">{compact(data[last].value)}</text>

        {active !== null && (
          <g aria-hidden="true">
            <line x1={x(active)} x2={x(active)} y1={m.top} y2={m.top + ih} stroke="var(--ink-muted)" strokeWidth={1} />
            <circle cx={x(active)} cy={y(data[active].value)} r={5} fill="var(--primary)" stroke="var(--surface)" strokeWidth={2} />
          </g>
        )}
        <rect
          x={m.left} y={m.top} width={iw} height={ih} fill="transparent"
          onPointerMove={onMove} onPointerLeave={() => setActive(null)}
        />
      </svg>
      {active !== null && (
        <div className="chart-tooltip" style={{ left: x(active), top: y(data[active].value) }} aria-hidden="true">
          <b>{fmt(data[active].value)}</b>{data[active].detail ?? data[active].label}
        </div>
      )}
      <DataTable caption={summary} data={data} valueHeader={valueHeader} format={fmt} />
    </div>
  );
}

/* --------------------------------------------------------------------------
   Horizontal bar chart: single series, value at the tip, per-bar tooltip
   -------------------------------------------------------------------------- */
// Formats are named (not functions) so server components can pass them as props.
const FORMATS = {
  number: (n: number) => n.toLocaleString("en-GB"),
  percent: (n: number) => `${n}%`,
  rating: (n: number) => n.toFixed(1),
};

export function BarChart({
  data, summary, valueHeader, max, valueFormat = "number",
}: { data: Datum[]; summary: string; valueHeader: string; max?: number; valueFormat?: keyof typeof FORMATS }) {
  const format = FORMATS[valueFormat];
  const [ref, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const labelW = Math.min(180, Math.max(110, width * 0.36));
  const valueW = 56;
  const band = 36;
  const bar = 20;
  const height = data.length * band + 8;
  const top = max ?? niceMax(Math.max(...data.map((d) => d.value)));
  const iw = width - labelW - valueW;
  const w = (v: number) => Math.max(2, (v / top) * iw);

  function barPath(x0: number, y0: number, len: number, h: number, r = 4) {
    const rr = Math.min(r, len / 2, h / 2);
    const x1 = x0 + len;
    return `M${x0},${y0} H${x1 - rr} Q${x1},${y0} ${x1},${y0 + rr} V${y0 + h - rr} Q${x1},${y0 + h} ${x1 - rr},${y0 + h} H${x0} Z`;
  }

  const truncate = (s: string) => {
    const maxChars = Math.floor((labelW - 12) / 6.6);
    return s.length > maxChars ? s.slice(0, maxChars - 1) + "…" : s;
  };

  return (
    <div ref={ref} className="chart-wrap">
      <svg width={width} height={height} role="img" aria-label={summary}>
        <line className="grid-line" x1={labelW} x2={labelW} y1={0} y2={height} />
        {data.map((d, i) => {
          const y0 = i * band + (band - bar) / 2 + 4;
          return (
            <g key={d.label} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)}>
              {/* Hit target spans the whole row, bigger than the mark. */}
              <rect x={0} y={i * band + 4} width={width} height={band} fill="transparent" />
              <text className="axis-text" x={labelW - 10} y={y0 + bar / 2} dy="0.32em" textAnchor="end" style={{ fill: "var(--ink-soft)" }}>
                <title>{d.label}</title>{truncate(d.label)}
              </text>
              <path className={`mark ${active !== null && active !== i ? "mark-dim" : ""}`} d={barPath(labelW, y0, w(d.value), bar)} />
              <text className="value-text" x={labelW + w(d.value) + 8} y={y0 + bar / 2} dy="0.32em">{format(d.value)}</text>
            </g>
          );
        })}
      </svg>
      {active !== null && (
        <div className="chart-tooltip" style={{ left: labelW + w(data[active].value) / 2, top: active * band + 10 }} aria-hidden="true">
          <b>{format(data[active].value)}</b>{data[active].detail ?? data[active].label}
        </div>
      )}
      <DataTable caption={summary} data={data} valueHeader={valueHeader} format={format} />
    </div>
  );
}
