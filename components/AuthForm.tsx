"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ReadUrl } from "./UrlState";

type Mode = "signin" | "signup";
type Errors = Partial<Record<"name" | "email" | "password" | "terms", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Sign in and create-account forms. There's no account system yet, so after the checks pass
 * nothing is sent or stored, and the message says so.
 */
export function AuthForm() {
  const [mode, setMode] = useState<Mode>("signin");
  const mounted = useRef(false);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [password, setPassword] = useState("");
  const statusRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const uid = useId();

  // Keep ?mode= in the address so "Create account" links can be shared.
  // (Skips the first run, so it doesn't wipe ?mode=signup before ReadUrl applies it.)
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    const url = mode === "signup" ? "?mode=signup" : window.location.pathname;
    window.history.replaceState(window.history.state, "", url);
  }, [mode]);

  const switchTo = (m: Mode) => { setMode(m); setErrors({}); setDone(""); setPassword(""); };

  const rules = [
    { ok: password.length >= 8, label: "At least 8 characters" },
    { ok: /[A-Za-z]/.test(password) && /\d/.test(password), label: "A letter and a number" },
  ];

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const email = String(f.get("email") ?? "").trim();
    const next: Errors = {};
    if (mode === "signup" && !name) next.name = "Add your name.";
    if (!EMAIL.test(email)) next.email = "Enter an email address like name@example.com.";
    if (!password) next.password = "Enter your password.";
    else if (mode === "signup" && !rules.every((r) => r.ok)) next.password = "Use at least 8 characters, with a letter and a number.";
    if (mode === "signup" && !f.get("terms")) next.terms = "Please agree to the terms to continue.";
    setErrors(next);
    if (Object.keys(next).length) {
      setDone("");
      // Wait for the invalid fields to render, then move to the first one.
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    // Nothing is sent anywhere: clear the form, including the password.
    e.currentTarget.reset();
    setPassword("");
    setDone(
      mode === "signin"
        ? "Accounts aren't open yet, so there's nothing to sign in to. Nothing you typed was sent or saved."
        : "Thanks for your interest. Accounts aren't open yet, so we haven't created one or saved your details.",
    );
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  const field = (key: keyof Errors) => ({
    "aria-invalid": !!errors[key] || undefined,
    "aria-describedby": errors[key] ? `${uid}-${key}-err` : undefined,
  });
  const err = (key: keyof Errors) => errors[key] && <p id={`${uid}-${key}-err`} className="field-error">{errors[key]}</p>;

  return (
    <div className="auth-card">
      <ReadUrl onRead={(u) => { const m: Mode = u.get("mode") === "signup" ? "signup" : "signin"; if (m !== mode) switchTo(m); }} />
      <div className="auth-tabs" role="group" aria-label="Choose">
        <button type="button" aria-pressed={mode === "signin"} onClick={() => switchTo("signin")}>Sign in</button>
        <button type="button" aria-pressed={mode === "signup"} onClick={() => switchTo("signup")}>Create account</button>
      </div>

      <div>
        <h1 className="display auth-title">{mode === "signin" ? "Welcome back" : "Join Podium"}</h1>
        <p className="muted auth-sub">
          {mode === "signin" ? "Sign in to see your bag, entries and reviews in one place." : "Save your bag, keep track of event entries and get race-day notes."}
        </p>
      </div>

      <form ref={formRef} onSubmit={onSubmit} noValidate className="auth-form" key={mode}>
        {mode === "signup" && (
          <div>
            <label htmlFor={`${uid}-name`} className="auth-label">Name</label>
            <input id={`${uid}-name`} name="name" className="field-input" autoComplete="name" maxLength={60} {...field("name")} />
            {err("name")}
          </div>
        )}
        <div>
          <label htmlFor={`${uid}-email`} className="auth-label">Email</label>
          <input id={`${uid}-email`} name="email" type="email" className="field-input" autoComplete="email" inputMode="email" {...field("email")} />
          {err("email")}
        </div>
        <div>
          <div className="auth-label-row">
            <label htmlFor={`${uid}-pw`} className="auth-label">Password</label>
            {mode === "signin" && <Link href="/help#account" className="auth-link">Forgot password?</Link>}
          </div>
          <div className="pw-wrap">
            <input
              id={`${uid}-pw`} name="password" type={showPw ? "text" : "password"} className="field-input"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password} onChange={(e) => setPassword(e.target.value)}
              {...field("password")}
              aria-describedby={[errors.password && `${uid}-password-err`, mode === "signup" && `${uid}-rules`].filter(Boolean).join(" ") || undefined}
            />
            <button type="button" className="pw-toggle" onClick={() => setShowPw((s) => !s)} aria-pressed={showPw} aria-label={showPw ? "Hide password" : "Show password"}>
              {showPw ? "Hide" : "Show"}
            </button>
          </div>
          {err("password")}
          {mode === "signup" && (
            <ul id={`${uid}-rules`} className="pw-rules" aria-label="Password needs">
              {rules.map((r) => <li key={r.label} data-ok={r.ok || undefined}>{r.ok ? "✓" : "·"} {r.label}</li>)}
            </ul>
          )}
        </div>
        {mode === "signup" && (
          <div>
            <label className="auth-check">
              <input type="checkbox" name="terms" {...field("terms")} />
              <span>I agree to the terms and to Podium contacting me about my account.</span>
            </label>
            {err("terms")}
          </div>
        )}
        <button type="submit" className="btn btn-ink btn-block">{mode === "signin" ? "Sign in" : "Create account"}</button>
      </form>

      <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="auth-status">
        {done && <p className="noted-msg">{done}</p>}
      </div>

      <p className="auth-switch">
        {mode === "signin" ? <>New to Podium? <button type="button" onClick={() => switchTo("signup")}>Create an account</button></>
          : <>Already have an account? <button type="button" onClick={() => switchTo("signin")}>Sign in</button></>}
      </p>
    </div>
  );
}
