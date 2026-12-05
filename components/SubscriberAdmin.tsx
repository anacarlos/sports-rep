"use client";

import { useActionState, useEffect, useId, useState } from "react";
import { removeSubscriber, saveSubscriber, type AdminState } from "@/app/admin/actions";
import type { Subscriber } from "@/lib/newsletter";

const idle: AdminState = { status: "idle" };
const joined = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" });

export function SubscriberAdmin({ rows }: { rows: Subscriber[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q ? rows.filter((r) => `${r.first_name} ${r.last_name} ${r.email}`.toLowerCase().includes(q)) : rows;

  return (
    <div className="admin-body">
      <AddSubscriber />

      <div className="admin-tools">
        <p className="admin-count" aria-live="polite">
          {q ? `${shown.length} of ${rows.length}` : rows.length} {rows.length === 1 ? "subscriber" : "subscribers"}
        </p>
        <label htmlFor="admin-search" className="sr-only">Search by name or email</label>
        <input id="admin-search" type="search" className="field-input admin-search" placeholder="Search by name or email" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {shown.length === 0 ? (
        <p className="admin-note">{rows.length === 0 ? "Nobody has signed up yet." : "Nobody matches that search."}</p>
      ) : (
        <ul className="admin-list">
          <li className="admin-row admin-row-head" aria-hidden="true">
            <span>Name</span><span>Email</span><span>Joined</span><span />
          </li>
          {shown.map((r) => <SubscriberRow key={r.id} row={r} />)}
        </ul>
      )}
    </div>
  );
}

function AddSubscriber() {
  const [state, action, pending] = useActionState(saveSubscriber, idle);
  const [open, setOpen] = useState(false);
  // A new key after each success empties the form.
  const formKey = state.status === "success" ? state.done : "form";

  return (
    <div className="admin-add">
      {!open ? (
        <button type="button" className="btn btn-ink" onClick={() => setOpen(true)}>Add a subscriber</button>
      ) : (
        <form key={formKey} action={action} className="admin-form" noValidate aria-label="Add a subscriber">
          <SubscriberFields state={state} />
          <div className="admin-actions">
            <button type="submit" className="btn btn-ink" disabled={pending}>{pending ? "Adding…" : "Add"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Close</button>
          </div>
        </form>
      )}
      <Status state={state} />
    </div>
  );
}

function SubscriberRow({ row }: { row: Subscriber }) {
  const [editing, setEditing] = useState(false);
  const [saved, save, saving] = useActionState(saveSubscriber, idle);
  const [removed, remove, removing] = useActionState(removeSubscriber, idle);
  const name = `${row.first_name} ${row.last_name}`;

  useEffect(() => { if (saved.status === "success") setEditing(false); }, [saved]);

  if (editing) {
    return (
      <li className="admin-row admin-row-edit">
        <form action={save} className="admin-form" noValidate aria-label={`Edit ${name}`}>
          <input type="hidden" name="id" value={row.id} />
          <SubscriberFields state={saved} initial={{ first: row.first_name, last: row.last_name, email: row.email }} />
          <div className="admin-actions">
            <button type="submit" className="btn btn-ink" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
        <Status state={saved} />
      </li>
    );
  }

  return (
    <li className="admin-row">
      <span className="admin-name">{name}</span>
      <span className="admin-email">{row.email}</span>
      <span className="muted">{joined.format(new Date(row.created_at))}</span>
      <span className="admin-row-actions">
        <button type="button" className="btn btn-sm" onClick={() => setEditing(true)} aria-label={`Edit ${name}`}>Edit</button>
        <form
          action={remove}
          onSubmit={(e) => { if (!window.confirm(`Delete ${name} (${row.email})?\n\nThis removes them from the list for good and can't be undone.`)) e.preventDefault(); }}
        >
          <input type="hidden" name="id" value={row.id} />
          <button type="submit" className="btn btn-sm admin-delete" disabled={removing} aria-label={`Delete ${name}`}>
            {removing ? "Deleting…" : "Delete"}
          </button>
        </form>
      </span>
      {removed.status === "error" && <p className="field-error admin-row-msg" role="alert">{removed.message}</p>}
    </li>
  );
}

function SubscriberFields({ state, initial }: { state: AdminState; initial?: { first: string; last: string; email: string } }) {
  const uid = useId();
  const v = state.status === "error" && state.values ? state.values : initial;
  const err = state.status === "error" ? state.errors ?? {} : {};
  const fields = [
    { name: "first", label: "First name", auto: "off", max: 40 },
    { name: "last", label: "Last name", auto: "off", max: 40 },
    { name: "email", label: "Email", auto: "off", max: 254, type: "email" },
  ] as const;

  return (
    <div className="admin-fields">
      {fields.map((f) => {
        const id = `${uid}-${f.name}`;
        const e = err[f.name];
        return (
          <div key={f.name}>
            <label htmlFor={id} className="admin-label">{f.label}</label>
            <input
              id={id} name={f.name} type={"type" in f ? f.type : "text"} className="field-input" autoComplete={f.auto} maxLength={f.max}
              defaultValue={v?.[f.name]} aria-invalid={!!e} aria-describedby={e ? `${id}-err` : undefined}
            />
            {e && <p id={`${id}-err`} className="field-error">{e}</p>}
          </div>
        );
      })}
    </div>
  );
}

function Status({ state }: { state: AdminState }) {
  if (state.status === "idle" || !state.message) return null;
  return (
    <p className={state.status === "error" ? "field-error admin-status" : "admin-status admin-ok"} role={state.status === "error" ? "alert" : "status"}>
      {state.message}
    </p>
  );
}
