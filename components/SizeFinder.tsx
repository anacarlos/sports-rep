"use client";

import { useId, useState } from "react";

export type SizeChart = { label: string; note: string; columns: string[]; rows: Record<string, string[]> };

/** "82–87" → [82, 87] */
const range = (s: string) => s.split(/[–-]/).map(Number) as [number, number];

/**
 * Index of the size that fits a measurement. Between two sizes, `between` decides:
 * "up" (most pieces) or "down" (swimwear, which relaxes in water).
 */
function sizeIndex(v: number, ranges: [number, number][], between: "up" | "down") {
  if (v < ranges[0][0]) return { i: 0, edge: "below" as const };
  if (v > ranges[ranges.length - 1][1]) return { i: ranges.length - 1, edge: "above" as const };
  const inside = ranges.findIndex(([lo, hi]) => v >= lo && v <= hi);
  if (inside >= 0) return { i: inside, edge: null };
  const next = ranges.findIndex(([lo]) => v < lo);
  return { i: between === "up" ? next : next - 1, edge: "between" as const };
}

/** Measurement name without the unit: "Chest (cm)" → "chest". */
const measure = (c: string) => c.replace(/\s*\(.*\)/, "").toLowerCase();

/**
 * "Find your size": enter your measurements and get a size from this piece's chart,
 * with a button that selects it. Everything is worked out in the browser.
 */
export function SizeFinder({ chart, fit, onPick }: { chart: SizeChart; fit: string; onPick: (size: string) => void }) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<string[]>(chart.columns.map(() => ""));
  const [error, setError] = useState("");
  const [badField, setBadField] = useState(-1);
  const [result, setResult] = useState<{ size: string; why: string } | null>(null);
  const uid = useId();
  const sizes = Object.keys(chart.rows);
  const between = chart.label === "Swimwear" ? "down" : "up";

  function find(e: React.FormEvent) {
    e.preventDefault();
    const nums = values.map((v) => Number(v.replace(",", ".")));
    const bad = nums.findIndex((n, i) => !values[i].trim() || !Number.isFinite(n) || n < 40 || n > 200);
    if (bad >= 0) {
      setResult(null);
      setBadField(bad);
      setError(`Enter your ${measure(chart.columns[bad])} in centimetres, between 40 and 200.`);
      requestAnimationFrame(() => document.getElementById(`${uid}-m${bad}`)?.focus());
      return;
    }
    setError("");
    setBadField(-1);
    const picks = nums.map((n, c) => sizeIndex(n, sizes.map((s) => range(chart.rows[s][c])), between));
    const best = Math.max(...picks.map((p) => p.i));
    const size = sizes[best];
    const notes: string[] = [];
    if (picks.length > 1 && new Set(picks.map((p) => p.i)).size > 1) {
      notes.push(`Your ${picks.map((p, c) => `${measure(chart.columns[c])} suggests ${sizes[p.i]}`).join(" and your ")}, so we've gone with the larger.`);
    }
    if (picks.some((p) => p.edge === "between")) {
      notes.push(between === "down" ? "You're between sizes, so we've chosen the smaller one: the fabric relaxes in water." : "You're between sizes, so we've chosen the larger one.");
    }
    if (picks.some((p) => p.edge === "above")) notes.push("You measure above our XL, so this may feel close-fitting.");
    if (picks.some((p) => p.edge === "below")) notes.push("You measure below our XS, so this may feel roomy.");
    notes.push(fit);
    setResult({ size, why: notes.join(" ") });
  }

  return (
    <div className="sf">
      <button type="button" className="sf-btn" aria-expanded={open} aria-controls={`${uid}-panel`} onClick={() => setOpen((o) => !o)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="8" width="20" height="8" rx="2" /><path d="M6 8v3M10 8v4M14 8v3M18 8v4" />
        </svg>
        Find your size
      </button>
      <div id={`${uid}-panel`} className="sf-panel" hidden={!open}>
        <p className="sf-note">{chart.note}</p>
        <form onSubmit={find} noValidate className="sf-form">
          <div className="sf-fields">
            {chart.columns.map((c, i) => (
              <div key={c}>
                <label htmlFor={`${uid}-m${i}`} className="auth-label">{c}</label>
                <input
                  id={`${uid}-m${i}`} className="field-input" inputMode="decimal" autoComplete="off" placeholder="e.g. 92"
                  value={values[i]} onChange={(e) => setValues((v) => v.map((x, j) => (j === i ? e.target.value : x)))}
                  aria-invalid={badField === i || undefined}
                  aria-describedby={badField === i ? `${uid}-err` : undefined}
                />
              </div>
            ))}
          </div>
          <button type="submit" className="btn btn-ink sf-go">Find my size</button>
        </form>
        {error && <p id={`${uid}-err`} className="field-error" style={{ marginLeft: 4 }}>{error}</p>}
        <div role="status" aria-live="polite">
          {result && (
            <div className="sf-result">
              <p><span className="sf-size">{result.size}</span> <b>We suggest size {result.size}</b></p>
              <p className="muted">{result.why}</p>
              <button type="button" className="btn btn-sm" onClick={() => { onPick(result.size); setOpen(false); }}>Choose {result.size}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
