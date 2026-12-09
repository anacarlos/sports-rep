// Loading state for a public profile: the outline of the profile card while it loads.
export default function ProfileLoading() {
  return (
    <section className="wrap page-top public-profile" aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading profile…</p>
      <div className="pp-card">
        <div className="sk-profile-head">
          <div className="sk sk-avatar" />
          <div style={{ flex: 1 }}>
            <div className="sk sk-name" />
            <div className="sk sk-line sk-short" />
          </div>
        </div>
        <div className="sk sk-line" />
        <div className="sk sk-line sk-short" />
      </div>
    </section>
  );
}
