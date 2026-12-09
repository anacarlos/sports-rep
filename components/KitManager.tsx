"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { removeKit, saveKit, type KitState } from "@/app/kits/actions";
import { CATEGORIES, eventDate, events, money, products } from "@/lib/catalog";
import { KIT_MAX, KIT_MAX_PIECES, KIT_NOTE_MAX, KIT_TITLE_MAX, type Kit } from "@/lib/kitFields";
import { KitCard } from "./KitCard";
import { Media } from "./Media";

const idle: KitState = { status: "idle" };
const upcoming = [...events].sort((a, b) => a.date.localeCompare(b.date));

export function KitManager({ kits, preselect, isPublic }: { kits: Kit[]; preselect?: string; isPublic: boolean }) {
  // Coming from "Add to a kit" on a product page opens the form straight away.
  const [creating, setCreating] = useState(!!preselect || kits.length === 0);

  return (
    <div className="admin-body">
      {!isPublic && (
        <p className="admin-note">Your profile is private, so only you can see your kits. Turn on &ldquo;Show my profile publicly&rdquo; in Account settings to show them.</p>
      )}

      {creating ? (
        <KitForm preselect={preselect} onDone={() => setCreating(false)} onClose={kits.length ? () => setCreating(false) : undefined} />
      ) : kits.length < KIT_MAX ? (
        <div><button type="button" className="btn btn-ink" onClick={() => setCreating(true)}>New kit</button></div>
      ) : (
        <p className="muted">You have {KIT_MAX} kits, the most you can have. Delete one to add another.</p>
      )}

      {kits.length > 0 && (
        <div className="kit-list">
          {kits.map((k) => <KitRow key={k.id} kit={k} />)}
        </div>
      )}
    </div>
  );
}

function KitRow({ kit }: { kit: Kit }) {
  const [editing, setEditing] = useState(false);
  const [removed, remove, removing] = useActionState(removeKit, idle);

  if (editing) return <KitForm kit={kit} onDone={() => setEditing(false)} onClose={() => setEditing(false)} />;
  return (
    <div>
      <KitCard kit={kit}>
        <div className="admin-row-actions">
          <button type="button" className="btn btn-sm" onClick={() => setEditing(true)} aria-label={`Edit ${kit.title}`}>Edit</button>
          <form action={remove} onSubmit={(e) => { if (!window.confirm(`Delete "${kit.title}"?\n\nThis can't be undone.`)) e.preventDefault(); }}>
            <input type="hidden" name="id" value={kit.id} />
            <button type="submit" className="btn btn-sm admin-delete" disabled={removing} aria-label={`Delete ${kit.title}`}>{removing ? "Deleting…" : "Delete"}</button>
          </form>
        </div>
      </KitCard>
      {removed.status === "error" && <p className="field-error" role="alert">{removed.message}</p>}
    </div>
  );
}

function KitForm({ kit, preselect, onDone, onClose }: { kit?: Kit; preselect?: string; onDone: () => void; onClose?: () => void }) {
  const [state, action, saving] = useActionState(saveKit, idle);
  const v = state.status === "error" && state.values ? state.values : {
    title: kit?.title ?? "", event: kit?.event_slug ?? "", note: kit?.note ?? "", products: kit?.product_slugs ?? (preselect ? [preselect] : []),
  };
  const err = state.status === "error" ? state.errors ?? {} : {};
  const [picked, setPicked] = useState<string[]>(v.products);
  const [cat, setCat] = useState<string>("All");
  const [note, setNote] = useState(v.note);
  const shown = useMemo(() => (cat === "All" ? products : products.filter((p) => p.category === cat)), [cat]);
  const uid = kit?.id ?? "new";

  useEffect(() => { if (state.status === "success") onDone(); }, [state, onDone]);

  const toggle = (slug: string) => setPicked((cur) => cur.includes(slug) ? cur.filter((s) => s !== slug) : cur.length < KIT_MAX_PIECES ? [...cur, slug] : cur);

  return (
    <form action={action} className="admin-form kit-form" noValidate aria-labelledby={`kit-${uid}-title`}>
      {kit && <input type="hidden" name="id" value={kit.id} />}
      <h2 id={`kit-${uid}-title`} className="profile-form-title">{kit ? "Edit kit" : "New kit"}</h2>

      <div className="admin-fields pp-fields">
        <div>
          <label htmlFor={`kit-${uid}-name`} className="admin-label">Kit name</label>
          <input
            id={`kit-${uid}-name`} name="title" className="field-input" maxLength={KIT_TITLE_MAX} defaultValue={v.title} placeholder="Half marathon day"
            aria-invalid={!!err.title} aria-describedby={err.title ? `kit-${uid}-name-err` : undefined}
          />
          {err.title && <p id={`kit-${uid}-name-err`} className="field-error">{err.title}</p>}
        </div>
        <div>
          <label htmlFor={`kit-${uid}-event`} className="admin-label">For an event (optional)</label>
          <select id={`kit-${uid}-event`} name="event" className="field-input" defaultValue={v.event} aria-invalid={!!err.event}>
            <option value="">No event, just training</option>
            {upcoming.map((e) => { const d = eventDate(e); return <option key={e.slug} value={e.slug}>{e.name} · {d.day} {d.mon}</option>; })}
          </select>
          {err.event && <p className="field-error">{err.event}</p>}
        </div>
      </div>

      <div>
        <label htmlFor={`kit-${uid}-note`} className="admin-label">Note (optional)</label>
        <textarea
          id={`kit-${uid}-note`} name="note" className="field-input pp-bio-input" rows={2} maxLength={KIT_NOTE_MAX} value={note} onChange={(e) => setNote(e.target.value)}
          placeholder="Light layers for an early start, then the tee for the finish."
        />
        <p className="muted profile-hint">{note.length}/{KIT_NOTE_MAX}</p>
      </div>

      <fieldset className="pp-sports">
        <legend className="admin-label">Pieces ({picked.length} of up to {KIT_MAX_PIECES} picked)</legend>
        <div className="kit-filter" role="group" aria-label="Show category">
          {["All", ...CATEGORIES].map((c) => (
            <button key={c} type="button" className="kit-filter-btn" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
        {/* Picked pieces in other categories still get sent with the form. */}
        {picked.filter((s) => !shown.some((p) => p.slug === s)).map((s) => <input key={s} type="hidden" name="products" value={s} />)}
        <ul className="kit-picker">
          {shown.map((p) => {
            const on = picked.includes(p.slug);
            return (
              <li key={p.slug}>
                <label className={`kit-pick${on ? " is-on" : ""}`}>
                  <input type="checkbox" name="products" value={p.slug} checked={on} onChange={() => toggle(p.slug)} disabled={!on && picked.length >= KIT_MAX_PIECES} />
                  <Media tone={p.tone} photo={p.photo} sizes="160px" ratio={4 / 5} className="kit-pick-img" decorative />
                  <span className="kit-piece-name">{p.name}</span>
                  <span className="muted kit-piece-meta">{p.category} · {money(p.price)}</span>
                  <span className="kit-pick-tick" aria-hidden="true">{on ? "✓" : "+"}</span>
                </label>
              </li>
            );
          })}
        </ul>
        {err.products && <p className="field-error" role="alert">{err.products}</p>}
      </fieldset>

      <div className="admin-actions">
        <button type="submit" className="btn btn-ink" disabled={saving}>{saving ? "Saving…" : kit ? "Save kit" : "Add kit"}</button>
        {onClose && <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>}
      </div>
      {state.status === "error" && state.message && <p className="field-error admin-status" role="alert">{state.message}</p>}
    </form>
  );
}
