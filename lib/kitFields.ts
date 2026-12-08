// Kit rules, shared by the form in the browser and the server. Matches supabase/migrations/…_create_kits.sql.
import { getEvent, getProduct } from "./catalog";

export const KIT_MAX_PIECES = 12;
export const KIT_MAX = 20;
export const KIT_TITLE_MAX = 60;
export const KIT_NOTE_MAX = 280;

export type Kit = { id: string; title: string; event_slug: string | null; note: string | null; product_slugs: string[]; created_at: string };
export type KitInput = { title: string; event: string; note: string; products: string[] };
export type KitErrors = Partial<Record<keyof KitInput, string>>;

/** Cleans up the form and checks it. Unknown products or events are dropped or rejected. */
export function checkKit(input: { title?: unknown; event?: unknown; note?: unknown; products?: unknown[] }) {
  const values: KitInput = {
    title: String(input.title ?? "").trim(),
    event: String(input.event ?? "").trim(),
    note: String(input.note ?? "").trim().replace(/\r\n/g, "\n"),
    products: (input.products ?? []).map(String).filter((s, i, all) => !!getProduct(s) && all.indexOf(s) === i),
  };
  const errors: KitErrors = {};
  if (!values.title || values.title.length > KIT_TITLE_MAX) errors.title = `Give your kit a name (up to ${KIT_TITLE_MAX} characters), like "Half marathon day".`;
  if (values.event && !getEvent(values.event)) errors.event = "Please pick an event from the list.";
  if (values.note.length > KIT_NOTE_MAX) errors.note = `Keep your note to ${KIT_NOTE_MAX} characters.`;
  if (values.products.length === 0) errors.products = "Pick at least one piece.";
  else if (values.products.length > KIT_MAX_PIECES) errors.products = `Pick up to ${KIT_MAX_PIECES} pieces.`;
  return { values, errors, ok: Object.keys(errors).length === 0 };
}
