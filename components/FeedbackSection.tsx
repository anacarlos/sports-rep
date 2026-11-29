import { getFeedbackFor, summarise, type TargetType } from "@/lib/feedback";
import { FeedbackForm } from "./FeedbackForm";
import { Stars } from "./Stars";

export async function FeedbackSection({ targetType, targetSlug, targetName }: { targetType: TargetType; targetSlug: string; targetName: string }) {
  const list = await getFeedbackFor(targetType, targetSlug);
  const { average, count } = summarise(list);

  return (
    <section className="section" aria-labelledby="feedback-title" id="feedback">
      <div className="container feedback-grid">
        <div>
          <span className="eyebrow">Community</span>
          <h2 id="feedback-title">Feedback</h2>
          <div className="feedback-summary">
            <span className="big">{count ? average.toFixed(1) : "–"}</span>
            <div>
              <Stars value={average} size={18} />
              <p className="muted" style={{ fontSize: "0.9rem" }}>
                {count ? `Based on ${count} review${count === 1 ? "" : "s"}` : "Be the first to leave a review"}
              </p>
            </div>
          </div>
          <FeedbackForm targetType={targetType} targetSlug={targetSlug} targetName={targetName} />
        </div>

        <div>
          <h3 className="sr-only">All reviews</h3>
          {list.length === 0 ? (
            <div className="empty"><p className="muted">No reviews yet. Yours could be the first.</p></div>
          ) : (
            <ol className="comment-list" reversed>
              {list.map((f) => <CommentItem key={f.id} name={f.name} rating={f.rating} body={f.body} createdAt={f.createdAt} />)}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}

export function CommentItem({ name, rating, body, createdAt, children, liProps }: { name: string; rating: number; body: string; createdAt: string; children?: React.ReactNode; liProps?: React.LiHTMLAttributes<HTMLLIElement> }) {
  const initials = name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  return (
    <li {...liProps}>
      <article className="comment">
        <header>
          <span className="who"><span className="avatar" aria-hidden="true">{initials}</span>{name}</span>
          <time dateTime={createdAt}>
            {new Date(createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
          </time>
        </header>
        <div style={{ marginBottom: 8 }}><Stars value={rating} size={14} /></div>
        <p>{body}</p>
        {children}
      </article>
    </li>
  );
}
