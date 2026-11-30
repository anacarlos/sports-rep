"use client";

import { useState } from "react";
import { COLOURS, money, SIZES, type ColourName } from "@/lib/catalog";
import { useShop } from "./ShopProvider";

/** Colour, size and "Add to bag" from the design. The bag is a browser-only preview. */
export function ProductPurchase({ slug, name, price, colours }: { slug: string; name: string; price: number; colours: ColourName[] }) {
  const { addToBag, toast } = useShop();
  const [colour, setColour] = useState(0);
  const [size, setSize] = useState<string>("M");

  return (
    <>
      <div>
        <p className="option-label" id="colour-label"><b>Colour</b> <span className="muted">— {colours[colour]}</span></p>
        <div className="swatches" role="radiogroup" aria-labelledby="colour-label">
          {colours.map((c, i) => (
            <button key={c} type="button" role="radio" aria-checked={i === colour} aria-label={c} className="swatch" style={{ background: COLOURS[c] }} onClick={() => setColour(i)} />
          ))}
        </div>
      </div>
      <div>
        <p className="option-label" id="size-label"><b>Size</b></p>
        <div className="sizes" role="radiogroup" aria-labelledby="size-label">
          {SIZES.map((z) => (
            <button key={z} type="button" role="radio" aria-checked={z === size} className="size" onClick={() => setSize(z)}>{z}</button>
          ))}
        </div>
      </div>
      <button
        type="button" className="btn btn-ink btn-block"
        onClick={() => { addToBag({ slug, colour: colours[colour], size }); toast(`${name} · ${colours[colour]} · ${size} added to bag`); }}
      >
        Add to bag — {money(price)}
      </button>
    </>
  );
}
