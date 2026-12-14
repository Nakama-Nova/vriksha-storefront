"use client";

import { T } from "@/components/T";
import { useEffect, useState } from "react";
import { getRecommended, type Product } from "@/lib/api";
import { seenPieces } from "@/lib/seen";
import { ProductCard } from "./ProductCard";

/** Suggestions from what this browser has looked at. Nothing is shown to someone who has looked at nothing. */
export function PickedForYou() {
  const [pieces, setPieces] = useState<Product[]>([]);

  useEffect(() => {
    const seen = seenPieces();
    if (!seen.length) return;
    getRecommended(seen).then(setPieces, () => {}); // a suggestion is never worth an error message
  }, []);

  if (!pieces.length) return null;
  return (
    <section className="section" style={{ paddingTop: 0 }} aria-labelledby="picked">
      <div className="wrap related stack" style={{ gap: 20 }}>
        <h2 id="picked"><T k="Picked for you" /></h2>
        <div className="grid-products">
          {pieces.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
