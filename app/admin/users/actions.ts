"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { adminSession } from "@/lib/adminAccess";
import { getProfile, isRole, updateProfile, type ProfileChanges } from "@/lib/profiles";
import { isTier } from "@/lib/tiers";

export type ProfileFields = { first: string; last: string; role: string; tier: string };
export type ProfileState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<keyof ProfileFields, string>>;
  values?: ProfileFields;
  /** Changes on every success, so the form knows to close. */
  done?: number;
};

/**
 * Admins edit someone's first name, last name, role and plan.
 * Names are also changed in the person's Clerk account, because the site copies names from Clerk
 * each time they sign in. Admins can change their own role too (the form warns them first); if the site
 * ends up with no admin, run this in Supabase's SQL editor:
 *   update public.profiles set role = 'admin' where email = 'you@example.com';
 */
export async function saveProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const { access, me } = await adminSession();
  if (access !== "admin" || !me) return { status: "error", message: "Only admins can edit profiles." };

  const id = String(formData.get("id") ?? "");
  const values: ProfileFields = {
    first: String(formData.get("first") ?? "").trim(),
    last: String(formData.get("last") ?? "").trim(),
    role: String(formData.get("role") ?? ""),
    tier: String(formData.get("tier") ?? ""),
  };
  const errors: ProfileState["errors"] = {};
  if (!values.first || values.first.length > 80) errors.first = "Please add a first name (up to 80 characters).";
  if (!values.last || values.last.length > 80) errors.last = "Please add a last name (up to 80 characters).";
  if (!isRole(values.role)) errors.role = "Please pick User or Admin.";
  if (!isTier(values.tier)) errors.tier = "Please pick Free or Pro.";
  if (Object.keys(errors).length) return { status: "error", message: "Please check the highlighted fields.", errors, values };
  if (!id || id.length > 64) return { status: "error", message: "This profile couldn't be found.", values };

  try {
    const current = await getProfile(id);
    if (!current) return { status: "error", message: "This profile no longer exists. Refresh the page.", values };

    const changes: ProfileChanges = {};
    if (values.first !== (current.first_name ?? "") || values.last !== (current.last_name ?? "")) {
      // Change it in Clerk first, so the next sign-in doesn't put the old name back.
      const clerk = await clerkClient();
      await clerk.users.updateUser(id, { firstName: values.first, lastName: values.last });
      changes.first_name = values.first;
      changes.last_name = values.last;
    }
    if (values.role !== current.role && isRole(values.role)) changes.role = values.role;
    if (values.tier !== current.tier && isTier(values.tier)) {
      changes.tier = values.tier;
      changes.pro_ends_at = null; // an old end date mustn't undo this
    }
    if (Object.keys(changes).length === 0) return { status: "success", message: "Nothing to change.", done: Date.now() };

    await updateProfile(id, changes);
  } catch (err) {
    console.error("Admin: saving a profile failed:", err);
    return { status: "error", message: "Sorry, the profile couldn't be saved. Please try again in a moment.", values };
  }

  revalidatePath("/admin", "layout");
  return { status: "success", message: "Profile saved.", done: Date.now() };
}
