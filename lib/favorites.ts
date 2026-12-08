// Favourite products, kept in Supabase. Only call from server code.
import "server-only";
import { checkSupabase, supabaseTable } from "./supabase";

export const FAV_MAX = 100;

function table() {
  const db = supabaseTable("favorites");
  if (!db) throw new Error("Supabase isn't set up, so favourites can't be saved.");
  return db;
}

/** Someone's favourite product slugs, newest first. */
export async function listFavorites(profileId: string): Promise<string[]> {
  const db = table();
  const res = await checkSupabase(await fetch(`${db.endpoint}?profile_id=eq.${encodeURIComponent(profileId)}&select=product_slug&order=created_at.desc`, {
    cache: "no-store", headers: db.headers,
  }));
  return ((await res.json()) as { product_slug: string }[]).map((r) => r.product_slug);
}

export async function addFavorite(profileId: string, slug: string) {
  const db = table();
  await checkSupabase(await fetch(db.endpoint, {
    method: "POST", cache: "no-store",
    // Adding one that's already there does nothing.
    headers: { ...db.headers, "Content-Type": "application/json", Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify({ profile_id: profileId, product_slug: slug }),
  }));
}

export async function removeFavorite(profileId: string, slug: string) {
  const db = table();
  await checkSupabase(await fetch(`${db.endpoint}?profile_id=eq.${encodeURIComponent(profileId)}&product_slug=eq.${encodeURIComponent(slug)}`, {
    method: "DELETE", cache: "no-store", headers: { ...db.headers, Prefer: "return=minimal" },
  }));
}
