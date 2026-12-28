// Downloads the PDF book, only with a paid order for it. The file is in a private Supabase bucket.
import { BOOK } from "@/lib/book";
import { SITE } from "@/lib/catalog";
import { paidOrder } from "@/lib/orders";
import { checkSupabase, supabaseStorage } from "@/lib/supabase";

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("session_id") ?? "";
  try {
    const order = await paidOrder(id);
    if (!order?.book) return Response.redirect(`${SITE.url}/book`, 303);
    const db = supabaseStorage(`books/${BOOK.file}`);
    if (!db) throw new Error("Supabase isn't set up, so the book can't be downloaded.");
    const res = await checkSupabase(await fetch(db.endpoint, { cache: "no-store", headers: db.headers }));
    return new Response(res.body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${BOOK.file}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    console.error("Book: download failed:", err);
    return new Response("Sorry, the book couldn't be downloaded. Please try again in a moment.", { status: 503 });
  }
}
