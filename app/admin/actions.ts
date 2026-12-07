"use server";

import { revalidatePath } from "next/cache";
import { checkAdmin } from "@/lib/adminAccess";
import {
  checkSubscriber, createSubscriber, deleteSubscriber, isSubscriberId, updateSubscriber,
  type SubscriberErrors, type SubscriberInput,
} from "@/lib/newsletter";
import { SupabaseError } from "@/lib/supabase";

export type AdminState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: SubscriberErrors;
  values?: SubscriberInput;
  /** Changes on every success, so forms know to reset or close. */
  done?: number;
};

const OFF: AdminState = { status: "error", message: "Only admins can change subscribers." };

/** Adds a subscriber, or edits one when the form has an id. */
export async function saveSubscriber(_prev: AdminState, formData: FormData): Promise<AdminState> {
  if ((await checkAdmin()) !== "admin") return OFF;
  const id = String(formData.get("id") ?? "");
  if (id && !isSubscriberId(id)) return { status: "error", message: "This subscriber couldn't be found." };

  const { values, errors, ok } = checkSubscriber({ first: formData.get("first"), last: formData.get("last"), email: formData.get("email") });
  if (!ok) return { status: "error", message: "Please check the highlighted fields.", errors, values };

  try {
    if (id) {
      if (!(await updateSubscriber(id, values))) {
        return { status: "error", message: "This person is no longer on the list. Refresh the page to see the latest.", values };
      }
    } else {
      await createSubscriber(values);
    }
  } catch (err) {
    if (err instanceof SupabaseError && err.code === "23505") {
      return { status: "error", message: "Please check the highlighted field.", errors: { email: "This email is already on the list." }, values };
    }
    console.error("Admin: saving a subscriber failed:", err);
    return { status: "error", message: "Sorry, that couldn't be saved. Please try again in a moment.", values };
  }

  revalidatePath("/admin");
  return { status: "success", message: id ? "Changes saved." : `Added ${values.first} ${values.last}.`, done: Date.now() };
}

export async function removeSubscriber(_prev: AdminState, formData: FormData): Promise<AdminState> {
  if ((await checkAdmin()) !== "admin") return OFF;
  const id = String(formData.get("id") ?? "");
  if (!isSubscriberId(id)) return { status: "error", message: "This subscriber couldn't be found." };
  try {
    await deleteSubscriber(id);
  } catch (err) {
    console.error("Admin: deleting a subscriber failed:", err);
    return { status: "error", message: "Sorry, that couldn't be deleted. Please try again in a moment." };
  }
  revalidatePath("/admin");
  return { status: "success", done: Date.now() };
}
