import { getFeedbackFor, summarise, type TargetType } from "@/lib/feedback";
import { FIT_LABEL, FITS } from "@/lib/guides";
import { ReviewForm } from "./ReviewForm";
import { Stars } from "./Stars";

export const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
export const reviewDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export async function Reviews({ targetType, targetSlug, prompt }: { targetType: TargetType; targetSlug: string; prompt: string }) {
  const list = await getFeedbackFor(targetType, targetSlug);
  const { average, count } = summarise(list);
  const dist = [5, 4, 3, 2, 1].map((n) => list.filter((r) => r.rating === n).length);
  const max = Math.max(1, ...dist);
  const fits = FITS.map((f) => ({ fit: f, n: list.filter((r) => r.fit === f).length }));
  const fitTotal = fits.reduce((s, f) => s + f.n, 0);
  const topFit = [...fits].sort((a, b) => b.n - a.n)[0];
  const fitSplit = fits.filter((f) => f.n === topFit.n).length > 1;

  return (
    <section className="wrap section" aria-labelledby="reviews-title" id="reviews">
      <h2 id="reviews-title" className="display h-section" style={{ marginBottom: 40 }} data-reveal="">Reviews</h2>
      <div className="reviews-grid">
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }} data-reveal="">
          <div className="rev-summary">
            <div>
              <div className="rev-big">{count ? average.toFixed(1) : "–"}</div>
              <div style={{ fontSize: 16, marginTop: 6 }}><Stars value={average} label={count ? undefined : "No ratings yet"} /></div>
              <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{count} review{count === 1 ? "" : "s"}</div>
            </div>
            <ul className="dist light-dist" style={{ flex: 1, minWidth: 180, listStyle: "none", margin: 0, padding: 0 }} aria-label="Rating breakdown">
              {dist.map((c, i) => (
                <li key={i} className="dist-row" aria-label={`${5 - i} stars: ${c}`}>
                  <span aria-hidden="true">{5 - i}</span>
                  <div className="dist-track" aria-hidden="true"><div className="dist-fill" style={{ width: `${Math.round((c / max) * 100)}%` }} /></div>
                  <span className="dist-pct" aria-hidden="true">{count ? Math.round((c / count) * 100) : 0}%</span>
                </li>
              ))}
            </ul>
          </div>
          {targetType === "product" && fitTotal > 0 && (
            <div className="fit-summary">
              <p>
                {fitSplit ? <><b>Opinions on fit are split</b> <span className="muted">across {fitTotal} reviewers</span></>
                  : <><b>{FIT_LABEL[topFit.fit]}</b> <span className="muted">says {topFit.n} of {fitTotal} reviewer{fitTotal === 1 ? "" : "s"}</span></>}
              </p>
              <div className="fit-scale" aria-hidden="true">
                {fits.filter((f) => f.n > 0).map((f) => <span key={f.fit} style={{ flexGrow: f.n }} className={`fit-${f.fit}`} />)}
              </div>
              <ul className="fit-legend">
                {fits.map((f) => <li key={f.fit}><i className={`fit-${f.fit}`} aria-hidden="true" />{FIT_LABEL[f.fit]}: {f.n}</li>)}
              </ul>
            </div>
          )}
          <ReviewForm targetType={targetType} targetSlug={targetSlug} prompt={prompt} />
        </div>

        <div data-reveal="">
          {list.length === 0 ? (
            <p className="muted" style={{ paddingTop: 24, borderTop: "1px solid var(--hairline)" }}>No reviews yet. Yours could be the first.</p>
          ) : (
            <ol className="rev-list" aria-label="All reviews">
              {list.map((r) => (
                <li key={r.id} className="rev-item">
                  <div className="who">
                    <span className="avatar" aria-hidden="true">{initials(r.name)}</span>
                    <div><b>{r.name}</b><span><time dateTime={r.createdAt}>{reviewDate(r.createdAt)}</time></span></div>
                    <Stars value={r.rating} />
                  </div>
                  <p>{r.body}</p>
                  {r.fit && <span className="pill fit-tag">Fit: {FIT_LABEL[r.fit].toLowerCase()}</span>}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
