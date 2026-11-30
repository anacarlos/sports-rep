"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitFeedback, type FeedbackState } from "@/app/actions";
import { FIT_LABEL, FITS } from "@/lib/guides";
import { useShop } from "./ShopProvider";

const WORDS = ["Tap a star to rate", "Not for me", "Could be better", "Good", "Very good", "Loved it"];
const initial: FeedbackState = { status: "idle" };

export function ReviewForm({ targetType, targetSlug, prompt }: { targetType: "product" | "event"; targetSlug: string; prompt: string }) {
  const [state, action, pending] = useActionState(submitFeedback, initial);
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [fit, setFit] = useState("");
  const statusRef = useRef<HTMLDivElement>(null);
  const { toast } = useShop();

  useEffect(() => {
    if (state.status === "success") { setStars(0); setFit(""); toast("Review posted"); }
    if (state.status === "error" && state.values) { setStars(Number(state.values.rating) || 0); setFit(state.values.fit ?? ""); }
    if (state.status !== "idle") statusRef.current?.focus();
  }, [state, toast]);

  const err = state.errors ?? {};
  const v = state.status === "error" ? state.values : undefined;
  const shown = hover || stars;

  return (
    <form action={action} className="rev-form" noValidate aria-labelledby="review-form-title">
      <div>
        <h3 id="review-form-title" className="h-card">Share your feedback</h3>
        <p className="muted" style={{ marginTop: 6, fontSize: 14 }}>{prompt}</p>
      </div>
      <input type="hidden" name="targetType" value={targetType} />
      <input type="hidden" name="targetSlug" value={targetSlug} />
      <input type="hidden" name="rating" value={stars || ""} />
      <input type="hidden" name="fit" value={fit} />
      <div className="hp" aria-hidden="true"><label htmlFor="rv-site">Website</label><input id="rv-site" name="website" tabIndex={-1} autoComplete="off" /></div>

      <fieldset style={{ border: 0, margin: 0, padding: 0 }} aria-describedby={err.rating ? "rv-stars-err" : undefined}>
        <legend className="sr-only">Your rating</legend>
        <div className="star-pick" role="radiogroup" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} star${n > 1 ? "s" : ""}, ${WORDS[n]}`}
              className={n <= shown ? "lit" : ""} onClick={() => setStars(n)} onMouseEnter={() => setHover(n)}
              tabIndex={stars ? (stars === n ? 0 : -1) : n === 1 ? 0 : -1}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); setStars(Math.min(5, (stars || 0) + 1)); }
                if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); setStars(Math.max(1, (stars || 2) - 1)); }
              }}
            >★</button>
          ))}
          <span className="star-word" aria-hidden="true">{WORDS[shown]}</span>
        </div>
        {err.rating && <p id="rv-stars-err" className="field-error" style={{ marginLeft: 0 }}>{err.rating}</p>}
      </fieldset>

      {targetType === "product" && (
        <fieldset className="fit-pick">
          <legend>How does it fit? <span className="muted">(optional)</span></legend>
          <div>
            {FITS.map((f) => (
              <label key={f} className="chip-btn" data-on={fit === f || undefined}>
                <input type="radio" name="fit-choice" value={f} checked={fit === f} onChange={() => setFit(f)} className="sr-only" />
                {FIT_LABEL[f]}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div>
        <label htmlFor="rv-name" className="sr-only">Your name</label>
        <input id="rv-name" name="name" className="field-input" placeholder="Your name" autoComplete="name" maxLength={60} defaultValue={v?.name}
          aria-invalid={!!err.name} aria-describedby={err.name ? "rv-name-err" : undefined} />
        {err.name && <p id="rv-name-err" className="field-error">{err.name}</p>}
      </div>
      <div>
        <label htmlFor="rv-text" className="sr-only">Your review</label>
        <textarea id="rv-text" name="body" className="field-text" rows={4} placeholder={targetType === "product" ? "Fit, feel, how it held up…" : "Course, organisation, the finish…"} maxLength={1000}
          defaultValue={v?.body} aria-invalid={!!err.body} aria-describedby={err.body ? "rv-text-err" : undefined} />
        {err.body && <p id="rv-text-err" className="field-error">{err.body}</p>}
      </div>
      <button type="submit" className="btn btn-ink" style={{ alignSelf: "flex-start", height: 50, padding: "0 28px" }} disabled={pending}>
        {pending ? "Posting…" : "Post review"}
      </button>
      <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" style={{ outline: "none" }}>
        {state.status === "success" && <p style={{ fontSize: 14 }}>{state.message}</p>}
      </div>
    </form>
  );
}
