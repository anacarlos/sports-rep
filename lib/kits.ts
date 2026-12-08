// Kits, kept in Supabase. Only call from server code.
import "server-only";
import type { Kit, KitInput } from "./kitFields";
import { checkSupabase, supabaseTable } from "./supabase";

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isKitId = (id: string) => ID.test(id);

function table() {
  const db = supabaseTable("kits");
  if (!db) throw new Error("Supabase isn't set up, so kits can't be saved.");
  return db;
}

const COLUMNS = "id,title,event_slug,note,product_slugs,created_at";
const row = (k: KitInput) => ({ title: k.title, event_slug: k.event || null, note: k.note || null, product_slugs: k.products });

/** Someone's kits, newest first. */
export async function listKits(profileId: string): Promise<Kit[]> {
  const db = table();
  const res = await checkSupabase(await fetch(`${db.endpoint}?profile_id=eq.${encodeURIComponent(profileId)}&select=${COLUMNS}&order=created_at.desc`, {
    cache: "no-store", headers: db.headers,
  }));
  return res.json();
}

export async function createKit(profileId: string, k: KitInput) {
  const db = table();
  await checkSupabase(await fetch(db.endpoint, {
    method: "POST", cache: "no-store",
    headers: { ...db.headers, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ profile_id: profileId, ...row(k) }),
  }));
}

/** Only changes the kit if it belongs to this person. Returns false when there's no such kit of theirs. */
export async function updateKit(profileId: string, id: string, k: KitInput): Promise<boolean> {
  const db = table();
  const res = await checkSupabase(await fetch(`${db.endpoint}?id=eq.${id}&profile_id=eq.${encodeURIComponent(profileId)}`, {
    method: "PATCH", cache: "no-store",
    headers: { ...db.headers, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify({ ...row(k), updated_at: new Date().toISOString() }),
  }));
  return ((await res.json()) as unknown[]).length > 0;
}

/** Only deletes the kit if it belongs to this person. */
export async function deleteKit(profileId: string, id: string): Promise<boolean> {
  const db = table();
  const res = await checkSupabase(await fetch(`${db.endpoint}?id=eq.${id}&profile_id=eq.${encodeURIComponent(profileId)}`, {
    method: "DELETE", cache: "no-store", headers: { ...db.headers, Prefer: "return=representation" },
  }));
  return ((await res.json()) as unknown[]).length > 0;
}
