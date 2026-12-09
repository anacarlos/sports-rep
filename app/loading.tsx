// Loading state for any page that has to wait for data (My kits, Favorites, Admin, Search…):
// a grey outline of a page heading and cards, shown straight away while the page loads.
export default function Loading() {
  return (
    <section className="wrap page-top" aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading…</p>
      <div className="sk sk-eyebrow" />
      <div className="sk sk-title" />
      <div className="sk sk-line" />
      <div className="sk sk-line sk-short" />
      <div className="sk-grid">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="sk-card">
            <div className="sk sk-media" />
            <div className="sk sk-line" />
            <div className="sk sk-line sk-short" />
          </div>
        ))}
      </div>
    </section>
  );
}
