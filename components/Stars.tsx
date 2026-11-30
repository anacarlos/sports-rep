/** Star glyphs as in the design: olive for filled, sand for empty. The label carries the value. */
export function Stars({ value, label }: { value: number; label?: string }) {
  const on = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <span className="stars" role="img" aria-label={label ?? `Rated ${value.toFixed(1)} out of 5`}>
      <span className="on" aria-hidden="true">{"★".repeat(on)}</span>
      <span className="off" aria-hidden="true">{"★".repeat(5 - on)}</span>
    </span>
  );
}
