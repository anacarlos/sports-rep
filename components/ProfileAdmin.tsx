"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { saveProfile, type ProfileState } from "@/app/admin/users/actions";
import type { Profile, Role } from "@/lib/profiles";
import { TIER_LABEL, type Tier } from "@/lib/tiers";

const idle: ProfileState = { status: "idle" };
const joined = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" });
const ROLE_LABEL: Record<Role, string> = { user: "User", admin: "Admin" };

const fullName = (p: Profile) => [p.first_name, p.last_name].filter(Boolean).join(" ") || "No name yet";

export function ProfileAdmin({ rows, meId }: { rows: Profile[]; meId: string }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q ? rows.filter((r) => `${fullName(r)} ${r.email ?? ""} ${r.username ?? ""} ${r.role} ${r.tier}`.toLowerCase().includes(q)) : rows;
  const admins = rows.filter((r) => r.role === "admin").length;
  const pros = rows.filter((r) => r.tier === "pro").length;

  return (
    <div className="admin-body">
      <p className="muted admin-intro">
        Everyone who has signed in gets a profile automatically. Click Edit to change someone&rsquo;s name, role or plan. Admins can open the admin pages; users can&rsquo;t. Pro plans get more chat questions a day. Emails and pictures come from each person&rsquo;s sign-in account.
      </p>

      <div className="admin-tools">
        <p className="admin-count" aria-live="polite">
          {q ? `${shown.length} of ${rows.length}` : rows.length} {rows.length === 1 ? "profile" : "profiles"} · {admins} {admins === 1 ? "admin" : "admins"} · {pros} on Pro
        </p>
        <label htmlFor="profile-search" className="sr-only">Search by name, username, email, role or plan</label>
        <input id="profile-search" type="search" className="field-input admin-search" placeholder="Search by name, email, role or plan" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {shown.length === 0 ? (
        <p className="admin-note">{rows.length === 0 ? "Nobody has signed in yet." : "Nobody matches that search."}</p>
      ) : (
        <ul className="admin-list">
          <li className="admin-row profile-row admin-row-head" aria-hidden="true">
            <span>Name</span><span>Email</span><span>Joined</span><span>Role and plan</span>
          </li>
          {shown.map((r) => <ProfileRow key={r.id} row={r} isMe={r.id === meId} isOnlyAdmin={admins === 1 && r.role === "admin"} />)}
        </ul>
      )}
    </div>
  );
}

function ProfileRow({ row, isMe, isOnlyAdmin }: { row: Profile; isMe: boolean; isOnlyAdmin: boolean }) {
  const [editing, setEditing] = useState(false);
  const [state, action, saving] = useActionState(saveProfile, idle);
  const name = fullName(row);

  // Close the form after a successful save.
  useEffect(() => { if (state.status === "success") setEditing(false); }, [state]);

  if (editing) {
    const v = state.status === "error" && state.values ? state.values : { first: row.first_name ?? "", last: row.last_name ?? "", role: row.role, tier: row.tier };
    const err = state.status === "error" ? state.errors ?? {} : {};
    const uid = `p-${row.id}`;
    return (
      <li className="admin-row admin-row-edit">
        <form
          action={action} className="admin-form profile-form" noValidate aria-labelledby={`${uid}-title`}
          onSubmit={(e) => {
            // Warn before an admin makes themselves a user: they'd lose the admin pages straight away.
            const role = new FormData(e.currentTarget).get("role");
            if (isMe && row.role === "admin" && role === "user" && !window.confirm(
              "Change your own role to User?\n\nYou'll lose access to the admin pages straight away, and another admin will need to change it back."
              + (isOnlyAdmin ? "\n\nYou're the only admin, so afterwards nobody can open the admin pages until a role is fixed in Supabase." : ""),
            )) e.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={row.id} />
          <div>
            <h2 id={`${uid}-title`} className="profile-form-title">Edit profile</h2>
            <p className="muted profile-form-email">{row.email ?? "No email"}</p>
          </div>
          <div className="admin-fields">
            <Field id={`${uid}-first`} name="first" label="First name" value={v.first} error={err.first} />
            <Field id={`${uid}-last`} name="last" label="Last name" value={v.last} error={err.last} />
            <div>
              <label htmlFor={`${uid}-role`} className="admin-label">Role</label>
              <select
                id={`${uid}-role`} name="role" className="field-input" defaultValue={v.role}
                aria-invalid={!!err.role} aria-describedby={err.role ? `${uid}-role-err` : undefined}
              >
                {(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </select>
              {err.role && <p id={`${uid}-role-err`} className="field-error">{err.role}</p>}
            </div>
            <div>
              <label htmlFor={`${uid}-tier`} className="admin-label">Plan</label>
              <select
                id={`${uid}-tier`} name="tier" className="field-input" defaultValue={v.tier}
                aria-invalid={!!err.tier} aria-describedby={err.tier ? `${uid}-tier-err` : undefined}
              >
                {(Object.keys(TIER_LABEL) as Tier[]).map((t) => <option key={t} value={t}>{TIER_LABEL[t]}</option>)}
              </select>
              {err.tier && <p id={`${uid}-tier-err`} className="field-error">{err.tier}</p>}
            </div>
          </div>
          <p className="muted profile-hint">A new name is also saved to their sign-in account, so it shows everywhere.{row.stripe_subscription_id && " This person pays for Pro through Stripe: changing the plan here doesn't cancel their subscription."}</p>
          <div className="admin-actions profile-form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
            <button type="submit" className="btn btn-ink" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
          </div>
        </form>
        {state.status === "error" && state.message && <p className="field-error admin-status" role="alert">{state.message}</p>}
      </li>
    );
  }

  return (
    <li className="admin-row profile-row">
      <span className="profile-who">
        {row.avatar_url
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={row.avatar_url} alt="" width={36} height={36} loading="lazy" decoding="async" className="profile-avatar" />
          : <span className="profile-avatar" aria-hidden="true">{name.charAt(0)}</span>}
        <span className="profile-names">
          <span className="admin-name">{name}{isMe && <span className="profile-me">You</span>}</span>
          {row.username && <Link href={`/u/${row.username}`} className="muted profile-username">@{row.username}{!row.is_public && " · private"}</Link>}
        </span>
      </span>
      <span className="admin-email">{row.email ?? "No email"}</span>
      <span className="muted">{joined.format(new Date(row.created_at))}</span>
      <span className="profile-role">
        <span className={`profile-badge${row.role === "admin" ? " is-admin" : ""}`}>{ROLE_LABEL[row.role]}</span>
        <span className={`profile-badge${row.tier === "pro" ? " is-pro" : ""}`}>{TIER_LABEL[row.tier]}</span>
        <button type="button" className="btn btn-sm" onClick={() => setEditing(true)} aria-label={`Edit ${name}`}>Edit</button>
      </span>
      {state.status === "success" && state.message && <p className="admin-ok admin-row-msg" role="status">{state.message}</p>}
    </li>
  );
}

function Field({ id, name, label, value, error }: { id: string; name: string; label: string; value: string; error?: string }) {
  return (
    <div>
      <label htmlFor={id} className="admin-label">{label}</label>
      <input
        id={id} name={name} type="text" className="field-input" autoComplete="off" maxLength={80} defaultValue={value}
        aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined}
      />
      {error && <p id={`${id}-err`} className="field-error">{error}</p>}
    </div>
  );
}
