import type { Metadata } from "next";
import { CollectionBrowser } from "@/components/CollectionBrowser";
import { getRatings } from "@/lib/ratings";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Sportswear Collection: Running, Training & Tennis", path: "/products", description: "Shop Podium's sportswear: running tops, training tights, tennis polos, swimwear and cycling jerseys. Fewer, better pieces built to be worn hard and kept." });

export default async function CollectionPage() {
  const ratings = await getRatings("product");
  return (
    <section className="wrap page-top">
      <div className="page-intro">
        <p className="eyebrow">Shop</p>
        <h1 className="display h-page">The Collection</h1>
        <p className="lede">Fewer, better pieces for running, training, court and water. Built to be worn hard and kept for years.</p>
      </div>
      <CollectionBrowser ratings={ratings} />
    </section>
  );
}
