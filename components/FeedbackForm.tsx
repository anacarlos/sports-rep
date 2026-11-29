"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitFeedback, type FeedbackState } from "@/app/actions";
import { StarIcon } from "./Stars";

const initial: FeedbackState = { status: "idle" };
const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export function FeedbackForm({ targetType, targetSlug, targetName }: { targetType: "product" | "event"; targetSlug: string; targetName: string }) {
  const [state, action, pending] = useActionState(submitFeedback, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
    if (state.status !== "idle") statusRef.current?.focus();
  }, [state]);

  const err = state.errors ?? {};
  // Keep what the visitor typed if validation fails; the form is cleared on success.
  const v = state.status === "error" ? state.values : undefined;

  return (
    <form ref={formRef} action={action} className="form-card" noValidate aria-labelledby="feedback-form-title">
      <h3 id="feedback-form-title">Share your feedback</h3>
      <p className="muted" style={{ marginTop: -8, fontSize: "0.9rem" }}>Tell others what you think of {targetName}.</p>

      <input type="hidden" name="targetType" value={targetType} />
      <input type="hidden" name="targetSlug" value={targetSlug} />
      <div className="hp-field" aria-hidden="true">
        <label htmlFor="fb-website">Website</label>
        <input id="fb-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset className="rating-input" aria-describedby={err.rating ? "fb-rating-err" : undefined}>
        <legend>Your rating</legend>
        <div className="rating-options">
          {[1, 2, 3, 4, 5].map((n) => (
            <FragmentStar key={n} n={n} defaultChecked={v?.rating === String(n)} />
          ))}
        </div>
        {err.rating && <p id="fb-rating-err" className="field-error">{err.rating}</p>}
      </fieldset>

      <div className="field">
        <label htmlFor="fb-name">Name</label>
        <input
          id="fb-name" name="name" className="input" autoComplete="name" maxLength={60} required
          defaultValue={v?.name} aria-invalid={!!err.name} aria-describedby={err.name ? "fb-name-err" : undefined}
        />
        {err.name && <p id="fb-name-err" className="field-error">{err.name}</p>}
      </div>

      <div className="field">
        <label htmlFor="fb-body">Comment</label>
        <textarea
          id="fb-body" name="body" className="textarea" maxLength={1000} required
          defaultValue={v?.body} aria-invalid={!!err.body} aria-describedby={err.body ? "fb-body-err" : "fb-body-hint"}
        />
        {err.body ? <p id="fb-body-err" className="field-error">{err.body}</p> : <p id="fb-body-hint" className="muted" style={{ fontSize: "0.8rem" }}>10 to 1,000 characters.</p>}
      </div>

      <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite">
        {state.message && <p className={`form-status ${state.status === "success" ? "ok" : "err"}`}>{state.message}</p>}
      </div>

      <div>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Posting…" : "Post feedback"}
        </button>
      </div>
    </form>
  );
}

function FragmentStar({ n, defaultChecked }: { n: number; defaultChecked?: boolean }) {
  return (
    <>
      <input type="radio" id={`fb-rating-${n}`} name="rating" value={n} defaultChecked={defaultChecked} />
      <label htmlFor={`fb-rating-${n}`} title={LABELS[n]}>
        <StarIcon size={28} />
        <span className="sr-only">{n} star{n > 1 ? "s" : ""}, {LABELS[n]}</span>
      </label>
    </>
  );
}
