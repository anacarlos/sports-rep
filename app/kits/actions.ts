"use server";

import { revalidatePath } from "next/cache";
import { checkKit, KIT_MAX, type KitErrors, type KitInput } from "@/lib/kitFields";
import { createKit, deleteKit, isKitId, listKits, updateKit } from "@/lib/kits";
import { myProfile } from "@/lib/profiles";

export type KitState = { status: "idle" | "success" | "error"; message?: string; errors?: KitErrors; values?: KitInput; done?: number };

function refresh(username: string | null) {
  revalidatePath("/kits");
  if (username) revalidatePath(`/u/${username}`);
}

/** Creates a kit, or edits one when the form has an id. People can only change their own kits. */
export async function saveKit(_prev: KitState, formData: FormData): Promise<KitState> {
  const me = await myProfile().catch(() => null);
  if (!me) return { status: "error", message: "Please sign in again to save your kit." };

  const id = String(formData.get("id") ?? "");
  if (id && !isKitId(id)) return { status: "error", message: "This kit couldn't be found." };
  const { values, errors, ok } = checkKit({
    title: formData.get("title"), event: formData.get("event"), note: formData.get("note"), products: formData.getAll("products"),
  });
  if (!ok) return { status: "error", message: "Please check the highlighted fields.", errors, values };

  try {
    if (id) {
      if (!(await updateKit(me.id, id, values))) return { status: "error", message: "This kit no longer exists. Refresh the page.", values };
    } else {
      if ((await listKits(me.id)).length >= KIT_MAX) return { status: "error", message: `You can have up to ${KIT_MAX} kits. Delete one to add another.`, values };
      await createKit(me.id, values);
    }
  } catch (err) {
    console.error("Kits: saving failed:", err);
    return { status: "error", message: "Sorry, your kit couldn't be saved. Please try again in a moment.", values };
  }

  refresh(me.username);
  return { status: "success", message: id ? "Kit saved." : `Added "${values.title}".`, done: Date.now() };
}

export async function removeKit(_prev: KitState, formData: FormData): Promise<KitState> {
  const me = await myProfile().catch(() => null);
  if (!me) return { status: "error", message: "Please sign in again." };
  const id = String(formData.get("id") ?? "");
  if (!isKitId(id)) return { status: "error", message: "This kit couldn't be found." };
  try {
    await deleteKit(me.id, id);
  } catch (err) {
    console.error("Kits: deleting failed:", err);
    return { status: "error", message: "Sorry, that couldn't be deleted. Please try again in a moment." };
  }
  refresh(me.username);
  return { status: "success", done: Date.now() };
}
