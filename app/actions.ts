"use server";

import { revalidatePath } from "next/cache";
import { getEvent, getProduct } from "@/lib/catalog";
import { addFeedback, type TargetType } from "@/lib/feedback";

export type FeedbackState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<"name" | "rating" | "body", string>>;
  values?: { name: string; body: string; rating: string };
};

export async function submitFeedback(_prev: FeedbackState, formData: FormData): Promise<FeedbackState> {
  const targetType = String(formData.get("targetType") ?? "") as TargetType;
  const targetSlug = String(formData.get("targetSlug") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const ratingRaw = String(formData.get("rating") ?? "");
  const rating = Number(ratingRaw);
  const values = { name, body, rating: ratingRaw };

  // Honeypot: real visitors never see or fill this field.
  if (String(formData.get("website") ?? "") !== "") {
    return { status: "success", message: "Thank you, your feedback has been posted." };
  }

  const exists = targetType === "product" ? getProduct(targetSlug) : targetType === "event" ? getEvent(targetSlug) : undefined;
  if (!exists) return { status: "error", message: "This item could not be found.", values };

  const errors: FeedbackState["errors"] = {};
  if (name.length < 2 || name.length > 60) errors.name = "Please enter a name between 2 and 60 characters.";
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Please choose a rating from 1 to 5 stars.";
  if (body.length < 10 || body.length > 1000) errors.body = "Please write between 10 and 1,000 characters.";
  if (Object.keys(errors).length) {
    return { status: "error", message: "Please fix the highlighted fields.", errors, values };
  }

  await addFeedback({ targetType, targetSlug, name, rating, body });

  revalidatePath(`/${targetType}s/${targetSlug}`);
  revalidatePath(`/${targetType}s`);
  revalidatePath("/insights");
  revalidatePath("/");
  return { status: "success", message: "Thank you, your feedback has been posted." };
}
