"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getEvent, getProduct } from "@/lib/catalog";
import { addFeedback, REVIEWS_TAG, type TargetType } from "@/lib/feedback";
import { FITS, type Fit } from "@/lib/guides";
import { addSubscriber, checkSubscriber, type SubscriberErrors } from "@/lib/newsletter";

export type FeedbackState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<"name" | "rating" | "body", string>>;
  values?: { name: string; body: string; rating: string; fit: string };
};

export async function submitFeedback(_prev: FeedbackState, formData: FormData): Promise<FeedbackState> {
  const targetType = String(formData.get("targetType") ?? "") as TargetType;
  const targetSlug = String(formData.get("targetSlug") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const ratingRaw = String(formData.get("rating") ?? "");
  const rating = Number(ratingRaw);
  const fitRaw = String(formData.get("fit") ?? "");
  const fit = targetType === "product" && (FITS as readonly string[]).includes(fitRaw) ? (fitRaw as Fit) : undefined;
  const values = { name, body, rating: ratingRaw, fit: fitRaw };

  // Honeypot: real visitors never see or fill this field.
  if (String(formData.get("website") ?? "") !== "") {
    return { status: "success", message: "Thank you. Your review is live below." };
  }

  const exists = targetType === "product" ? getProduct(targetSlug) : targetType === "event" ? getEvent(targetSlug) : undefined;
  if (!exists) return { status: "error", message: "This item could not be found.", values };

  const errors: FeedbackState["errors"] = {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Choose a rating from 1 to 5.";
  if (name.length < 1) errors.name = "Add your name.";
  else if (name.length > 60) errors.name = "Keep your name under 60 characters.";
  if (body.length < 12) errors.body = "Tell us a little more (at least 12 characters).";
  else if (body.length > 1000) errors.body = "Keep it under 1,000 characters.";
  if (Object.keys(errors).length) {
    return { status: "error", message: "Please check the highlighted fields.", errors, values };
  }

  try {
    await addFeedback({ targetType, targetSlug, name, rating, body, ...(fit && { fit }) });
  } catch (err) {
    console.error("Saving a review failed:", err);
    return { status: "error", message: "Sorry, we couldn't save your review. Please try again in a moment.", values };
  }

  updateTag(REVIEWS_TAG);

  revalidatePath(`/${targetType}s/${targetSlug}`);
  revalidatePath(`/${targetType}s`);
  revalidatePath("/insights");
  revalidatePath("/");
  return { status: "success", message: "Thank you. Your review is live below." };
}

export type SubscribeResult = { ok: boolean; errors?: SubscriberErrors };

/** Newsletter sign-up. New and existing subscribers get the same answer, so nobody can check who's on the list. */
export async function subscribe(input: { first: string; last: string; email: string; website: string }): Promise<SubscribeResult> {
  // Honeypot: real visitors never see or fill this field.
  if (input?.website) return { ok: true };

  const { values, errors, ok } = checkSubscriber(input);
  if (!ok) return { ok: false, errors };

  try {
    await addSubscriber(values);
    return { ok: true };
  } catch (err) {
    console.error("Saving a newsletter sign-up failed:", err);
    return { ok: false };
  }
}
