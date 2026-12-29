"use client";

import { useState } from "react";
import { buyNow } from "@/app/checkout/actions";
import { COLOURS, money, SIZES, type ColourName } from "@/lib/catalog";
import { BuyNow } from "./BuyNow";
import { LegalNote } from "./LegalNote";
import { SizeFinder, type SizeChart } from "./SizeFinder";
import { radioKeys } from "@/lib/radioKeys";
import { useShop } from "./ShopProvider";

/** Colour, size, "Add to bag" and "Buy now" from the design. The bag is kept in the browser. */
export function ProductPurchase({ slug, name, price, colours, sizing }: {
  slug: string; name: string; price: number; colours: ColourName[];
  /** The piece's size chart and fit note, for "Find your size". */
  sizing?: { chart: SizeChart; fit: string };
}) {
  const { addToBag, toast } = useShop();
  const [colour, setColour] = useState(0);
  const [size, setSize] = useState<string>("M");

  return (
    <>
      <div>
        <p className="option-label" id="colour-label"><b>Colour</b> <span className="muted">— {colours[colour]}</span></p>
        <div className="swatches" role="radiogroup" aria-labelledby="colour-label">
          {colours.map((c, i) => (
            <button key={c} type="button" role="radio" aria-checked={i === colour} aria-label={c} className="swatch" style={{ background: COLOURS[c] }} onClick={() => setColour(i)}
              {...radioKeys(colours.map((_, k) => k), colour, setColour, i)} />
          ))}
        </div>
      </div>
      <div>
        <p className="option-label" id="size-label"><b>Size</b> <span className="muted">— {size}</span></p>
        <div className="sizes" role="radiogroup" aria-labelledby="size-label">
          {SIZES.map((z, i) => (
            <button key={z} type="button" role="radio" aria-checked={z === size} className="size" onClick={() => setSize(z)} {...radioKeys(SIZES, size, setSize, i)}>{z}</button>
          ))}
        </div>
        {sizing && <SizeFinder chart={sizing.chart} fit={sizing.fit} onPick={(s) => { setSize(s); toast(`Size ${s} selected`); }} />}
      </div>
      <button
        type="button" className="btn btn-ink btn-block"
        onClick={() => { addToBag({ slug, colour: colours[colour], size }); toast(`${name} · ${colours[colour]} · ${size} added to bag`); }}
      >
        Add to bag — {money(price)}
      </button>
      <BuyNow className="btn btn-line btn-block" label="Buy now" start={() => buyNow({ slug, colour: colours[colour], size, qty: 1 })} />
      <LegalNote action="paying" refunds />
    </>
  );
}
