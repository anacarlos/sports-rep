// Small decorative-but-truthful charts for the dark "outcomes" section on the homepage.
// Server-rendered SVG; each one carries an aria-label with the numbers it shows.

/** Soft area chart: blush fading to sage, thin cream line, end dot. */
export function AreaSpark({ values, label, height = 150 }: { values: number[]; label: string; height?: number }) {
  const w = 600;
  const pad = 8;
  const max = Math.max(...values) * 1.1;
  const min = Math.min(...values) * 0.8;
  const x = (i: number) => pad + (i / (values.length - 1)) * (w - pad * 2);
  const y = (v: number) => pad + (1 - (v - min) / (max - min)) * (height - pad * 2);
  const line = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${x(values.length - 1)},${height} L${x(0)},${height} Z`;
  const last = values.length - 1;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label} preserveAspectRatio="none" style={{ height }}>
      <defs>
        <linearGradient id="area-fill" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E8B6A2" stopOpacity="0.55" />
          <stop offset="1" stopColor="#989752" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="area-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="area-mask"><rect width={w} height={height} fill="url(#area-fade)" /></mask>
      </defs>
      <path d={area} fill="url(#area-fill)" mask="url(#area-mask)" />
      <path d={line} fill="none" stroke="#EDDFCC" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(last)} cy={y(values[last])} r={5} fill="#EDDFCC" stroke="#262A20" strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Donut showing one share of a whole. */
export function Donut({ share, label, size = 132 }: { share: number; label: string; size?: number }) {
  const r = 50;
  const c = 2 * Math.PI * r;
  const on = Math.max(0, Math.min(1, share)) * c;
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={label} style={{ width: size, height: size }}>
      <defs>
        <linearGradient id="donut-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E8B6A2" />
          <stop offset="1" stopColor="#C8917F" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#3A3F33" strokeWidth="12" />
      <circle
        cx="60" cy="60" r={r} fill="none" stroke="url(#donut-fill)" strokeWidth="12" strokeLinecap="round"
        strokeDasharray={`${on} ${c - on}`} transform="rotate(-90 60 60)"
      />
    </svg>
  );
}

/** Row of thin bars with rounded tips, values 0–100. */
export function MiniBars({ values, label, height = 110 }: { values: number[]; label: string; height?: number }) {
  const gap = 10;
  const bar = 14;
  const w = values.length * (bar + gap) - gap;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label} style={{ height, width: "auto", maxWidth: "100%" }}>
      {values.map((v, i) => {
        const h = Math.max(4, (v / 100) * height);
        return (
          <g key={i}>
            <rect x={i * (bar + gap)} y={0} width={bar} height={height} rx={7} fill="#3A3F33" />
            <rect x={i * (bar + gap)} y={height - h} width={bar} height={h} rx={7} fill="#989752" />
          </g>
        );
      })}
    </svg>
  );
}
