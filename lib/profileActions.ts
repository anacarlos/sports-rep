"use server";

import { revalidatePath } from "next/cache";
import { getProduct } from "./catalog";
import { addFavorite, FAV_MAX, listFavorites, removeFavorite } from "./favorites";
import { myProfile, type Role } from "./profiles";
import type { Tier } from "./tiers";

export type Me = { role: Role; tier: Tier; /** Pays for Pro through Stripe. */ subscribed: boolean; username: string | null; favorites: string[] };

/**
 * Called from the browser right after sign-in (and when the account changes): makes or updates
 * the signed-in user's profile and returns their role, plan, username and favourite products.
 * Returns null when nobody is signed in.
 */
export async function syncMyProfile(): Promise<Me | null> {
  try {
    const profile = await myProfile();
    if (!profile) return null;
    const favorites = await listFavorites(profile.id).catch((err) => {
      console.error("Favourites: loading failed:", err);
      return [];
    });
    return { role: profile.role, tier: profile.tier, subscribed: !!profile.stripe_subscription_id, username: profile.username, favorites };
  } catch (err) {
    console.error("Profiles: saving the profile failed:", err);
    return null;
  }
}

/** Adds or removes a favourite product. Returns the person's favourites afterwards, or null if it failed. */
export async function setFavorite(slug: string, on: boolean): Promise<string[] | null> {
  if (typeof slug !== "string" || !getProduct(slug)) return null;
  const me = await myProfile().catch(() => null);
  if (!me) return null;
  try {
    if (on) {
      if ((await listFavorites(me.id)).length >= FAV_MAX) return null;
      await addFavorite(me.id, slug);
    } else {
      await removeFavorite(me.id, slug);
    }
    revalidatePath("/favorites");
    return await listFavorites(me.id);
  } catch (err) {
    console.error("Favourites: saving failed:", err);
    return null;
  }
}
