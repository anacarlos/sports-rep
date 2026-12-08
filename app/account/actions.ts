"use server";

import { revalidatePath } from "next/cache";
import { checkPublicFields, RESERVED_USERNAMES, USERNAME_RULE, type PublicFieldErrors, type PublicFields } from "@/lib/profileFields";
import { myProfile, savePublicFields, usernameIsFree } from "@/lib/profiles";
import { SupabaseError } from "@/lib/supabase";

export type PublicProfileState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: PublicFieldErrors;
  values?: PublicFields;
};

/** Saves the signed-in person's own public profile. */
export async function savePublicProfile(_prev: PublicProfileState, formData: FormData): Promise<PublicProfileState> {
  const me = await myProfile().catch(() => null);
  if (!me) return { status: "error", message: "Please sign in again to save your profile." };

  const { values, errors, ok } = checkPublicFields({
    username: formData.get("username"), bio: formData.get("bio"), location: formData.get("location"),
    sports: formData.getAll("sports"), website: formData.get("website"), instagram: formData.get("instagram"),
    tiktok: formData.get("tiktok"), x: formData.get("x"), youtube: formData.get("youtube"),
    strava: formData.get("strava"), is_public: formData.get("is_public"),
  });
  if (!ok) return { status: "error", message: "Please check the highlighted fields.", errors, values };

  try {
    await savePublicFields(me.id, values);
  } catch (err) {
    if (err instanceof SupabaseError && err.code === "23505") {
      return { status: "error", message: "Please check the highlighted field.", errors: { username: "That username is taken. Please try another." }, values };
    }
    console.error("Account: saving the public profile failed:", err);
    return { status: "error", message: "Sorry, your profile couldn't be saved. Please try again in a moment.", values };
  }

  revalidatePath("/account", "layout");
  if (me.username) revalidatePath(`/u/${me.username}`);
  revalidatePath(`/u/${values.username}`);
  return { status: "success", message: values.is_public ? "Profile saved. It's public." : "Profile saved. It's private, so only you can see it.", values };
}

export type UsernameCheck = "available" | "yours" | "taken" | "invalid" | "reserved" | "error";

/** Live check while typing on /account: is this username free? */
export async function checkUsername(raw: string): Promise<UsernameCheck> {
  const username = String(raw ?? "").trim().replace(/^@/, "").toLowerCase();
  if (!USERNAME_RULE.test(username)) return "invalid";
  if (RESERVED_USERNAMES.has(username)) return "reserved";
  const me = await myProfile().catch(() => null);
  if (!me) return "error";
  if (me.username === username) return "yours";
  try {
    return (await usernameIsFree(username, me.id)) ? "available" : "taken";
  } catch {
    return "error";
  }
}
