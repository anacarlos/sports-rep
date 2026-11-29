export function StarIcon({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2.8l2.83 5.74 6.33.92-4.58 4.47 1.08 6.31L12 17.27l-5.66 2.97 1.08-6.31L2.84 9.46l6.33-.92z" />
    </svg>
  );
}

/** Read-only rating display. The text label carries the value, so it isn't colour-only. */
export function Stars({ value, count, size = 16 }: { value: number; count?: number; size?: number }) {
  const rounded = Math.round(value);
  const label = count === 0 ? "No ratings yet" : `Rated ${value.toFixed(1)} out of 5${count !== undefined ? ` from ${count} review${count === 1 ? "" : "s"}` : ""}`;
  return (
    <span className="stars" role="img" aria-label={label}>
      <span style={{ display: "inline-flex", gap: 2 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <StarIcon key={i} size={size} className={i <= rounded ? "star-on" : "star-off"} />
        ))}
      </span>
      {count !== undefined && (
        <span aria-hidden="true">{count === 0 ? "No reviews" : `${value.toFixed(1)} (${count})`}</span>
      )}
    </span>
  );
}
