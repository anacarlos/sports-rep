import type { Metadata } from "next";
import { CollectionBrowser } from "@/components/CollectionBrowser";
import { getRatings } from "@/lib/ratings";

export const metadata: Metadata = {
  title: "The Collection",
  description: "Fewer, better pieces for running, training, court and water. Built to be worn hard and kept for years.",
  alternates: { canonical: "/products" },
};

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
