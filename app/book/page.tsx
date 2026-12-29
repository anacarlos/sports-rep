import type { Metadata } from "next";
import Image from "next/image";
import { buyBook } from "@/app/checkout/bookActions";
import { BuyNow } from "@/components/BuyNow";
import { LegalNote } from "@/components/LegalNote";
import { BOOK } from "@/lib/book";
import { events, money, products } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "The Podium Book: Kit & Events 2027", path: "/book",
  description: `Every Podium event and piece in one little PDF book: ${events.length} events, ${products.length} pieces, what's good about each, prices and dates. ${money(BOOK.price)}, no account needed.`,
});

const INSIDE = [
  { src: "/book/contents.jpg", alt: "The book's contents page, listing every event and piece", label: "Contents" },
  { src: "/book/event.jpg", alt: "An event page from the book, with its date, place, price and benefits", label: "An event" },
  { src: "/book/product.jpg", alt: "A kit page from the book, with its price, benefits, details and colours", label: "A piece" },
];

export default function BookPage() {
  return (
    <>
      <section className="wrap page-top book-hero">
        <Image src="/book/cover.jpg" alt={`Cover of ${BOOK.title}`} width={840} height={1190} sizes="(max-width: 640px) 80vw, 420px" className="book-page" priority />
        <div className="book-copy">
          <p className="eyebrow">PDF book</p>
          <h1 className="display h-page">{BOOK.title}</h1>
          <p className="lede">Our whole year in one little book. A page for every event and every piece, with what&rsquo;s good about each one.</p>
          <ul className="features">
            <li>{events.length} events, with dates, places and prices</li>
            <li>{products.length} pieces, with details, colours and prices</li>
            <li>{BOOK.pages} pages in A5, for your phone, tablet or printer</li>
            <li>No account needed</li>
          </ul>
          <BuyNow start={buyBook} label={`Buy now — ${money(BOOK.price)}`} />
          <LegalNote action="paying" refunds />
          <p className="note">Podium is a demo shop, so payments are practice only. Use the test card 4242 4242 4242 4242 with any future date and any CVC, never a real card. You can download the PDF straight after.</p>
        </div>
      </section>
      <section className="wrap section" aria-labelledby="inside-title">
        <h2 id="inside-title" className="display h-section">A look inside</h2>
        <ul className="book-inside">
          {INSIDE.map((p) => (
            <li key={p.src}>
              <Image src={p.src} alt={p.alt} width={840} height={1190} sizes="(max-width: 700px) 80vw, 360px" className="book-page" />
              <p className="muted">{p.label}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
