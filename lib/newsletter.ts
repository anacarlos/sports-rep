// Newsletter sign-ups, kept in Supabase (table in supabase/migrations).
import { checkSupabase, supabaseTable } from "./supabase";

export type Subscriber = { id: string; first_name: string; last_name: string; email: string; created_at: string };
export type SubscriberInput = { first: string; last: string; email: string };
export type SubscriberErrors = Partial<Record<keyof SubscriberInput, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Trims the fields and checks them against the table's rules. */
export function checkSubscriber(input: Partial<Record<keyof SubscriberInput, unknown>>) {
  const values = {
    first: String(input?.first ?? "").trim(),
    last: String(input?.last ?? "").trim(),
    email: String(input?.email ?? "").trim(),
  };
  const errors: SubscriberErrors = {};
  if (!values.first || values.first.length > 40) errors.first = "Please add your first name (up to 40 characters).";
  if (!values.last || values.last.length > 40) errors.last = "Please add your last name (up to 40 characters).";
  if (!EMAIL.test(values.email) || values.email.length > 254) errors.email = "Please submit a valid email address, like name@example.com.";
  return { values, errors, ok: Object.keys(errors).length === 0 };
}

export const isSubscriberId = (id: string) => ID.test(id);

function table() {
  const db = supabaseTable("newsletter_subscribers");
  if (!db) throw new Error("Supabase isn't set up, so newsletter sign-ups can't be saved.");
  return db;
}

const row = (s: SubscriberInput) => ({ first_name: s.first, last_name: s.last, email: s.email.toLowerCase() });

/** Public sign-up. Someone already on the list is left as they are. */
export async function addSubscriber(s: SubscriberInput) {
  const db = table();
  await checkSupabase(await fetch(`${db.endpoint}?on_conflict=email`, {
    method: "POST", cache: "no-store",
    headers: { ...db.headers, "Content-Type": "application/json", Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify(row(s)),
  }));
}

// ---- Admin only: call these only after checking the admin session. ----

export async function listSubscribers(): Promise<Subscriber[]> {
  const db = table();
  const res = await checkSupabase(await fetch(`${db.endpoint}?select=id,first_name,last_name,email,created_at&order=created_at.desc,id`, {
    cache: "no-store", headers: db.headers,
  }));
  return res.json();
}

/** Adds someone. Unlike the public form, an email already on the list is reported. */
export async function createSubscriber(s: SubscriberInput) {
  const db = table();
  await checkSupabase(await fetch(db.endpoint, {
    method: "POST", cache: "no-store",
    headers: { ...db.headers, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(row(s)),
  }));
}

/** Returns false when nobody has that id (already deleted, for example). */
export async function updateSubscriber(id: string, s: SubscriberInput) {
  const db = table();
  const res = await checkSupabase(await fetch(`${db.endpoint}?id=eq.${encodeURIComponent(id)}&select=id`, {
    method: "PATCH", cache: "no-store",
    headers: { ...db.headers, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify(row(s)),
  }));
  return ((await res.json()) as unknown[]).length > 0;
}

/** Permanently removes someone. Returns false when nobody has that id. */
export async function deleteSubscriber(id: string) {
  const db = table();
  const res = await checkSupabase(await fetch(`${db.endpoint}?id=eq.${encodeURIComponent(id)}&select=id`, {
    method: "DELETE", cache: "no-store",
    headers: { ...db.headers, Prefer: "return=representation" },
  }));
  return ((await res.json()) as unknown[]).length > 0;
}
