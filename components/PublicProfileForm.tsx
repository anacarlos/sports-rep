"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { checkUsername, savePublicProfile, type PublicProfileState, type UsernameCheck } from "@/app/account/actions";
import { BIO_MAX, MAX_SPORTS, PROFILE_SPORTS, type PublicFields } from "@/lib/profileFields";

/** The public profile fields on /account: username, bio, location, sports, links, and public/private. */
export function PublicProfileForm({ initial }: { initial: PublicFields }) {
  const [state, action, saving] = useActionState<PublicProfileState, FormData>(savePublicProfile, { status: "idle", values: initial });
  const v = state.values ?? initial;
  const err = state.status === "error" ? state.errors ?? {} : {};
  const [bio, setBio] = useState(v.bio);
  const [sports, setSports] = useState<string[]>(v.sports);
  // After a save, the link points at the saved username.
  const saved = state.status === "success" && state.values ? state.values : initial;

  // Let the menus pick up a new username.
  useEffect(() => { if (state.status === "success") window.dispatchEvent(new Event("podium:profile-saved")); }, [state]);

  const toggle = (s: string) => setSports((cur) => cur.includes(s) ? cur.filter((x) => x !== s) : cur.length < MAX_SPORTS ? [...cur, s] : cur);

  return (
    <form action={action} className="admin-form pp-form" noValidate aria-labelledby="public-profile-title">
      <div className="pp-form-head">
        <div>
          <h2 id="public-profile-title" className="profile-form-title">Public profile</h2>
          <p className="muted profile-form-email">What other people see on your profile page. Your email is never shown.</p>
        </div>
        <Link href={`/u/${saved.username}`} className="btn btn-sm">View my profile ↗</Link>
      </div>

      <div className="admin-fields pp-fields">
        <UsernameField value={v.username} error={err.username} />
        <TextField name="location" label="Location (optional)" value={v.location} error={err.location} max={60} placeholder="Lisbon, Portugal" />
      </div>

      <div>
        <label htmlFor="pp-bio" className="admin-label">Bio (optional)</label>
        <textarea
          id="pp-bio" name="bio" className="field-input pp-bio-input" rows={3} maxLength={BIO_MAX} value={bio} onChange={(e) => setBio(e.target.value)}
          placeholder="Trail runner, weekend swimmer, training for my first half marathon."
          aria-invalid={!!err.bio} aria-describedby={`pp-bio-count${err.bio ? " pp-bio-err" : ""}`}
        />
        <p id="pp-bio-count" className="muted profile-hint">{bio.length}/{BIO_MAX}</p>
        {err.bio && <p id="pp-bio-err" className="field-error">{err.bio}</p>}
      </div>

      <fieldset className="pp-sports">
        <legend className="admin-label">Favourite sports (up to {MAX_SPORTS})</legend>
        <div className="pp-sport-list">
          {PROFILE_SPORTS.map((s) => (
            <label key={s} className="pp-sport">
              <input type="checkbox" name="sports" value={s} checked={sports.includes(s)} onChange={() => toggle(s)} disabled={!sports.includes(s) && sports.length >= MAX_SPORTS} />
              <span>{s}</span>
            </label>
          ))}
        </div>
        {err.sports && <p className="field-error">{err.sports}</p>}
      </fieldset>

      <div className="admin-fields pp-fields">
        <TextField name="website" label="Website (optional)" value={v.website} error={err.website} max={200} placeholder="https://yoursite.com" type="url" />
        <TextField name="instagram" label="Instagram (optional)" value={v.instagram} error={err.instagram} prefix="@" max={100} placeholder="username" />
        <TextField name="tiktok" label="TikTok (optional)" value={v.tiktok} error={err.tiktok} prefix="@" max={100} placeholder="username" />
        <TextField name="x" label="X / Twitter (optional)" value={v.x} error={err.x} prefix="@" max={100} placeholder="username" />
        <TextField name="youtube" label="YouTube (optional)" value={v.youtube} error={err.youtube} prefix="@" max={100} placeholder="handle" />
        <TextField name="strava" label="Strava (optional)" value={v.strava} error={err.strava} max={100} placeholder="Athlete link or number" />
      </div>

      <label className="pp-public">
        <input type="checkbox" name="is_public" defaultChecked={v.is_public} />
        <span><strong>Show my profile publicly.</strong> <span className="muted">Turn this off to hide your page from everyone but you.</span></span>
      </label>

      <div className="admin-actions">
        <button type="submit" className="btn btn-ink" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
      </div>
      {state.status !== "idle" && state.message && (
        <p className={state.status === "error" ? "field-error admin-status" : "admin-status admin-ok"} role={state.status === "error" ? "alert" : "status"}>{state.message}</p>
      )}
    </form>
  );
}

const USERNAME_MSG: Record<UsernameCheck, { text: string; ok?: boolean }> = {
  available: { text: "Available", ok: true },
  yours: { text: "This is your current username", ok: true },
  taken: { text: "Already taken. Please try another." },
  invalid: { text: "Use 3 to 30 lowercase letters, numbers or underscores." },
  reserved: { text: "That username is reserved. Please pick another." },
  error: { text: "Couldn't check right now. You can still try saving." },
};

/** Username with a live "available / taken" check, half a second after you stop typing. */
function UsernameField({ value, error }: { value: string; error?: string }) {
  const [name, setName] = useState(value);
  const [check, setCheck] = useState<UsernameCheck | "checking" | null>(null);
  const clean = name.trim().replace(/^@/, "").toLowerCase();

  useEffect(() => {
    if (!clean || clean === value) { setCheck(null); return; } // Nothing to check until it changes.
    setCheck("checking");
    let live = true;
    const t = setTimeout(() => { checkUsername(clean).then((r) => { if (live) setCheck(r); }).catch(() => { if (live) setCheck("error"); }); }, 500);
    return () => { live = false; clearTimeout(t); };
  }, [clean]);

  const msg = check && check !== "checking" ? USERNAME_MSG[check] : null;
  const id = "pp-username";
  return (
    <div>
      <label htmlFor={id} className="admin-label">Username</label>
      <div className="pp-prefixed">
        <span aria-hidden="true">@</span>
        <input
          id={id} name="username" type="text" className="field-input" maxLength={31} value={name} onChange={(e) => setName(e.target.value)}
          autoComplete="off" autoCapitalize="none" spellCheck={false} aria-invalid={!!error || (msg ? !msg.ok : false)}
          aria-describedby={`${id}-hint ${id}-check${error ? ` ${id}-err` : ""}`}
        />
      </div>
      <p id={`${id}-hint`} className="muted profile-hint">Your page: /u/{clean || "username"}</p>
      <p id={`${id}-check`} className={`profile-hint pp-check${msg ? (msg.ok ? " is-ok" : " is-bad") : ""}`} aria-live="polite">
        {check === "checking" ? "Checking…" : msg?.text}
      </p>
      {error && <p id={`${id}-err`} className="field-error">{error}</p>}
    </div>
  );
}

function TextField({ name, label, value, error, max, placeholder, prefix, hint, type = "text" }: {
  name: string; label: string; value: string; error?: string; max: number; placeholder?: string; prefix?: string; hint?: string; type?: string;
}) {
  const id = `pp-${name}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="admin-label">{label}</label>
      <div className={prefix ? "pp-prefixed" : undefined}>
        {prefix && <span aria-hidden="true">{prefix}</span>}
        <input
          id={id} name={name} type={type} className="field-input" maxLength={max} defaultValue={value} placeholder={placeholder}
          autoComplete="off" autoCapitalize="none" spellCheck={false} aria-invalid={!!error} aria-describedby={describedBy}
        />
      </div>
      {hint && <p id={`${id}-hint`} className="muted profile-hint">{hint}</p>}
      {error && <p id={`${id}-err`} className="field-error">{error}</p>}
    </div>
  );
}
