"use server";

import { myProfile, type Role } from "./profiles";

/**
 * Called from the browser right after sign-in (and when the account changes): makes or updates
 * the signed-in user's profile and returns their role and username. Returns null when nobody is signed in.
 */
export async function syncMyProfile(): Promise<{ role: Role; username: string | null } | null> {
  try {
    const profile = await myProfile();
    return profile ? { role: profile.role, username: profile.username } : null;
  } catch (err) {
    console.error("Profiles: saving the profile failed:", err);
    return null;
  }
}
