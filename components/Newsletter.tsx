"use client";

import { useId, useRef, useState } from "react";

type Field = "first" | "last" | "email";
type Errors = Partial<Record<Field, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FIELDS: { key: Field; label: string; props: React.InputHTMLAttributes<HTMLInputElement> }[] = [
  { key: "first", label: "First name", props: { autoComplete: "given-name", maxLength: 40 } },
  { key: "last", label: "Last name", props: { autoComplete: "family-name", maxLength: 40 } },
  { key: "email", label: "Email address", props: { type: "email", inputMode: "email", autoComplete: "email" } },
];

/**
 * Newsletter band: first name, last name and email in one pill, with Subscribe.
 * There's no mailing list yet, so after the checks pass nothing is stored, and the message says so.
 */
export function Newsletter() {
  const [values, setValues] = useState<Record<Field, string>>({ first: "", last: "", email: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const uid = useId();

  const update = (k: Field) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
    if (done) setDone("");
  };

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (!values.first.trim()) next.first = "Please add your first name.";
    if (!values.last.trim()) next.last = "Please add your last name.";
    if (!EMAIL.test(values.email.trim())) next.email = "Please submit a valid email address, like name@example.com.";
    setErrors(next);
    if (Object.keys(next).length) {
      setDone("");
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setDone(`Thanks, ${values.first.trim()}. Sign-up isn't live yet, so we haven't stored your details.`);
    setValues({ first: "", last: "", email: "" });
  }

  const shown = FIELDS.filter((f) => errors[f.key]);

  return (
    <section className="nl-band" aria-labelledby={`${uid}-title`}>
      <div className="nl-inner">
        <div>
          <h2 id={`${uid}-title`} className="nl-title">Subscribe to race-day notes</h2>
          <p className="nl-sub">New pieces, event openings and training tips from Podium, once a month. No spam, and you can leave any time.</p>
        </div>
        <div>
          <form ref={formRef} onSubmit={onSubmit} noValidate>
            <div className="nl-pill">
              {FIELDS.map(({ key, label, props }) => (
                <div key={key} className={`nl-field nl-${key}`}>
                  <label htmlFor={`${uid}-${key}`} className="sr-only">{label}</label>
                  <input
                    id={`${uid}-${key}`} name={key} placeholder={label} value={values[key]} onChange={update(key)}
                    aria-invalid={!!errors[key] || undefined} aria-describedby={errors[key] ? `${uid}-${key}-err` : undefined}
                    // Password managers add attributes to inputs before React loads; ignore those differences.
                    suppressHydrationWarning
                    {...props}
                  />
                </div>
              ))}
              <button type="submit" className="nl-submit">Subscribe</button>
            </div>
            {shown.length > 0 && (
              <ul className="nl-errors">
                {shown.map((f) => <li key={f.key} id={`${uid}-${f.key}-err`}>{errors[f.key]}</li>)}
              </ul>
            )}
          </form>
          <div role="status" aria-live="polite">{done && <p className="nl-done">{done}</p>}</div>
        </div>
      </div>
    </section>
  );
}
