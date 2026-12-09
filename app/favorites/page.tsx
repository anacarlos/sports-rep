import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ProductCard } from "@/components/Cards";
import { getProduct, type Product } from "@/lib/catalog";
import { listFavorites } from "@/lib/favorites";
import { getFeedbackFor, summarise } from "@/lib/feedback";
import { myProfile } from "@/lib/profiles";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "My Favourites", index: false, description: "The Podium sportswear pieces you've saved with the heart, all in one place." });

// Signed-out visitors are sent to /sign-in first (see proxy.ts).
export default async function FavoritesPage() {
  await connection();
  const me = await myProfile().catch(() => null);
  let slugs: string[] | null = null;
  if (me) slugs = await listFavorites(me.id).catch((err) => { console.error("Favourites: loading failed:", err); return null; });
  const items = (slugs ?? []).map(getProduct).filter((p): p is Product => !!p);
  const ratings = await Promise.all(items.map(async (p) => summarise(await getFeedbackFor("product", p.slug).catch(() => []))));

  return (
    <section className="wrap page-top">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Your account</p>
          <h1 className="display admin-title">My favourites</h1>
          <p className="muted account-intro">Tap the heart on any piece to save it here.</p>
        </div>
      </div>

      {slugs === null ? (
        <p className="admin-note" role="alert">Sorry, your favourites couldn&rsquo;t be loaded. Please refresh in a moment.</p>
      ) : items.length === 0 ? (
        <div className="empty">
          <h2>No favourites yet</h2>
          <p>Tap the heart on a piece you like and it will show up here.</p>
          <Link href="/products" className="btn btn-ink" style={{ padding: "13px 24px", fontSize: 14 }}>Browse the collection</Link>
        </div>
      ) : (
        <div className="grid-products fav-grid">
          {items.map((p, i) => <ProductCard key={p.slug} product={p} rating={ratings[i]} as="h2" priority={i < 2} />)}
        </div>
      )}
    </section>
  );
}
