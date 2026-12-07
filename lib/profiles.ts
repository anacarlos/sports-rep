// User profiles, kept in Supabase (table in supabase/migrations/…_create_profiles.sql).
// Sign-in runs on Clerk; each signed-in Clerk user gets one row here, made automatically.
import "server-only";
import { currentUser } from "@clerk/nextjs/server";
import { checkSupabase, supabaseTable } from "./supabase";

export type Role = "user" | "admin";
export type Profile = {
  id: string; email: string | null; first_name: string | null; last_name: string | null;
  avatar_url: string | null; role: Role; created_at: string; updated_at: string;
};

type ClerkUser = NonNullable<Awaited<ReturnType<typeof currentUser>>>;

const cut = (s: string | null | undefined, max: number) => (s ? s.trim().slice(0, max) || null : null);

/**
 * Auto-profile: creates the signed-in user's profile the first time, and afterwards refreshes
 * their name, email and picture from Clerk. `role` is never sent, so it keeps whatever is set in
 * Supabase (new profiles start as "user").
 */
export async function ensureProfile(user: ClerkUser): Promise<Profile> {
  const db = supabaseTable("profiles");
  if (!db) throw new Error("Supabase isn't set up, so profiles can't be saved.");
  const res = await checkSupabase(await fetch(`${db.endpoint}?on_conflict=id`, {
    method: "POST", cache: "no-store",
    headers: { ...db.headers, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify({
      id: user.id,
      email: cut(user.primaryEmailAddress?.emailAddress?.toLowerCase(), 254),
      first_name: cut(user.firstName, 80),
      last_name: cut(user.lastName, 80),
      avatar_url: cut(user.imageUrl, 1000),
      updated_at: new Date().toISOString(),
    }),
  }));
  const [profile] = (await res.json()) as Profile[];
  return profile;
}

/** The signed-in user's profile (made if it's missing), or null when nobody is signed in. */
export async function myProfile(): Promise<Profile | null> {
  const user = await currentUser();
  return user ? ensureProfile(user) : null;
}

// ---- Admin only: call these only after checking the admin role. ----

export const ROLES: Role[] = ["user", "admin"];
export const isRole = (r: unknown): r is Role => ROLES.includes(r as Role);

function profilesTable() {
  const db = supabaseTable("profiles");
  if (!db) throw new Error("Supabase isn't set up, so profiles can't be loaded.");
  return db;
}

/** Every profile, newest first. */
export async function listProfiles(): Promise<Profile[]> {
  const db = profilesTable();
  const res = await checkSupabase(await fetch(`${db.endpoint}?select=*&order=created_at.desc,id`, { cache: "no-store", headers: db.headers }));
  return res.json();
}

export type ProfileChanges = { first_name?: string; last_name?: string; role?: Role };

/** Changes one person's name and/or role. Returns false when there's no such profile. */
export async function updateProfile(id: string, changes: ProfileChanges): Promise<boolean> {
  const db = profilesTable();
  const res = await checkSupabase(await fetch(`${db.endpoint}?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH", cache: "no-store",
    headers: { ...db.headers, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify({ ...changes, updated_at: new Date().toISOString() }),
  }));
  return ((await res.json()) as unknown[]).length > 0;
}

/** One profile by id, or null. */
export async function getProfile(id: string): Promise<Profile | null> {
  const db = profilesTable();
  const res = await checkSupabase(await fetch(`${db.endpoint}?id=eq.${encodeURIComponent(id)}&select=*`, { cache: "no-store", headers: db.headers }));
  const [p] = (await res.json()) as Profile[];
  return p ?? null;
}
