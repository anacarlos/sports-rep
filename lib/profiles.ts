// User profiles, kept in Supabase (table in supabase/migrations/…_create_profiles.sql).
// Sign-in runs on Clerk; each signed-in Clerk user gets one row here, made automatically.
import "server-only";
import { currentUser } from "@clerk/nextjs/server";
import type { PublicFields } from "./profileFields";
import { checkSupabase, SupabaseError, supabaseTable } from "./supabase";
import type { Tier } from "./tiers";

export type Role = "user" | "admin";
export type Profile = {
  id: string; email: string | null; first_name: string | null; last_name: string | null;
  avatar_url: string | null; role: Role; tier: Tier; created_at: string; updated_at: string;
  username: string | null; bio: string | null; location: string | null; sports: string[];
  website: string | null; instagram: string | null; tiktok: string | null; x: string | null; youtube: string | null; strava: string | null;
  is_public: boolean;
  /** Their Pro subscription in Stripe, and when it ends if they've cancelled. */
  stripe_customer_id: string | null; stripe_subscription_id: string | null; pro_ends_at: string | null;
};
/** What anyone can see on /u/<username>: no email, role or plan. (`id` is only used on the server, to spot the owner.) */
export type PublicProfile = Pick<Profile,
  "id" | "first_name" | "last_name" | "avatar_url" | "username" | "bio" | "location" | "sports" | "website" | "instagram" | "tiktok" | "x" | "youtube" | "strava" | "created_at">;

type ClerkUser = NonNullable<Awaited<ReturnType<typeof currentUser>>>;

const cut = (s: string | null | undefined, max: number) => (s ? s.trim().slice(0, max) || null : null);

/** A cancelled Pro plan ends on its date, even if Stripe's message about it never arrives. */
const withPlan = (p: Profile): Profile => (p.tier === "pro" && p.pro_ends_at && Date.parse(p.pro_ends_at) <= Date.now() ? { ...p, tier: "free" } : p);

/**
 * Auto-profile: creates the signed-in user's profile the first time, and afterwards refreshes
 * their name, email and picture from Clerk. `role` and `tier` are never sent, so they keep whatever is
 * set in Supabase (new profiles start as "user" on "free").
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
  return withPlan(profile.username ? profile : await giveUsername(profile));
}

/** A starting username from the person's name or email, like "ana_carlos". */
function usernameBase(p: Profile) {
  const raw = [p.first_name, p.last_name].filter(Boolean).join("_") || p.email?.split("@")[0] || "athlete";
  const base = raw.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 24);
  return base.length >= 3 ? base : `athlete_${base}`.replace(/_+$/, "");
}

/** Auto-profile, part 2: gives a new profile a free username. People can change it on /account. */
async function giveUsername(p: Profile): Promise<Profile> {
  const db = profilesTable();
  const base = usernameBase(p);
  for (let i = 0; i < 6; i++) {
    const username = i === 0 ? base : `${base}_${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      // Only fills it in if it's still empty, so two tabs signing in at once can't overwrite each other.
      const res = await checkSupabase(await fetch(`${db.endpoint}?id=eq.${encodeURIComponent(p.id)}&username=is.null`, {
        method: "PATCH", cache: "no-store",
        headers: { ...db.headers, "Content-Type": "application/json", Prefer: "return=representation" },
        body: JSON.stringify({ username }),
      }));
      const [updated] = (await res.json()) as Profile[];
      return updated ?? (await getProfile(p.id)) ?? p;
    } catch (err) {
      if (!(err instanceof SupabaseError && err.code === "23505")) throw err; // 23505: username taken, try another
    }
  }
  return p;
}

/** The signed-in user's profile (made if it's missing), or null when nobody is signed in. */
export async function myProfile(): Promise<Profile | null> {
  const user = await currentUser();
  return user ? ensureProfile(user) : null;
}

/** Someone's plan, by user id. Free if they have no profile yet or it can't be loaded. */
export async function getTier(id: string): Promise<Tier> {
  try {
    return (await getProfile(id))?.tier === "pro" ? "pro" : "free";
  } catch (err) {
    console.error("Profiles: loading the plan failed:", err instanceof Error ? err.message : err);
    return "free";
  }
}

const PUBLIC_COLUMNS = "id,first_name,last_name,avatar_url,username,bio,location,sports,website,instagram,tiktok,x,youtube,strava,created_at";

/** A public profile by username, or null when there's none or the person made theirs private. */
export async function getPublicProfile(username: string): Promise<PublicProfile | null> {
  if (!/^[a-z0-9_]{3,30}$/.test(username)) return null;
  const db = profilesTable();
  const res = await checkSupabase(await fetch(`${db.endpoint}?username=eq.${username}&is_public=is.true&select=${PUBLIC_COLUMNS}`, {
    cache: "no-store", headers: db.headers,
  }));
  const [p] = (await res.json()) as PublicProfile[];
  return p ?? null;
}

/** Saves someone's own public profile fields. Throws SupabaseError 23505 when the username is taken. */
export async function savePublicFields(id: string, f: PublicFields) {
  const db = profilesTable();
  await checkSupabase(await fetch(`${db.endpoint}?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH", cache: "no-store",
    headers: { ...db.headers, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({
      username: f.username, bio: f.bio || null, location: f.location || null, sports: f.sports,
      website: f.website || null, instagram: f.instagram || null, tiktok: f.tiktok || null,
      x: f.x || null, youtube: f.youtube || null, strava: f.strava || null,
      is_public: f.is_public, updated_at: new Date().toISOString(),
    }),
  }));
}

/** True when nobody else has this username. */
export async function usernameIsFree(username: string, myId: string): Promise<boolean> {
  const db = profilesTable();
  const res = await checkSupabase(await fetch(`${db.endpoint}?username=eq.${username}&id=neq.${encodeURIComponent(myId)}&select=id`, { cache: "no-store", headers: db.headers }));
  return ((await res.json()) as unknown[]).length === 0;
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
  return ((await res.json()) as Profile[]).map(withPlan);
}

export type ProfileChanges = { first_name?: string; last_name?: string; role?: Role; tier?: Tier; pro_ends_at?: string | null };

/** Changes one person's name, role and/or plan. Returns false when there's no such profile. */
export async function updateProfile(id: string, changes: ProfileChanges): Promise<boolean> {
  const db = profilesTable();
  const res = await checkSupabase(await fetch(`${db.endpoint}?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH", cache: "no-store",
    headers: { ...db.headers, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify({ ...changes, updated_at: new Date().toISOString() }),
  }));
  return ((await res.json()) as unknown[]).length > 0;
}

/** Saves what Stripe says about someone's subscription (see lib/subscription.ts). */
export async function saveSubscription(id: string, s: Partial<Pick<Profile, "tier" | "stripe_customer_id" | "stripe_subscription_id" | "pro_ends_at">>) {
  const db = profilesTable();
  await checkSupabase(await fetch(`${db.endpoint}?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH", cache: "no-store",
    headers: { ...db.headers, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ ...s, updated_at: new Date().toISOString() }),
  }));
}

/** One profile by id, or null. */
export async function getProfile(id: string): Promise<Profile | null> {
  const db = profilesTable();
  const res = await checkSupabase(await fetch(`${db.endpoint}?id=eq.${encodeURIComponent(id)}&select=*`, { cache: "no-store", headers: db.headers }));
  const [p] = (await res.json()) as Profile[];
  return p ? withPlan(p) : null;
}
