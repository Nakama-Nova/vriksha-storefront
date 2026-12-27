"use client";

import type { Product } from "@/lib/api";
import { useCompare } from "@/lib/compare";
import { useT } from "@/lib/prefs";
import { useWishlist } from "@/lib/wishlist";

export function openQuickView(product: Product) {
  window.dispatchEvent(new CustomEvent("vriksha-quick-view", { detail: product }));
}

export function ProductActions({ product }: { product: Product }) {
  const t = useT();
  const wish = useWishlist();
  const cmp = useCompare();
  const saved = wish.has(product.slug);
  const compared = cmp.has(product.slug);

  return (
    <div className="pc-actions">
      <button
        type="button"
        className={`pc-icon-btn${saved ? " active" : ""}`}
        aria-label={saved ? t("Remove from saved") : t("Save piece")}
        aria-pressed={saved}
        title={saved ? t("Saved") : t("Save piece")}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          wish.toggle(product.slug);
        }}
      >
        {saved ? "♥" : "♡"}
      </button>
      <button
        type="button"
        className="pc-icon-btn"
        aria-label={t("Quick view")}
        title={t("Quick view")}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          openQuickView(product);
        }}
      >
        👁
      </button>
      <button
        type="button"
        className={`pc-icon-btn${compared ? " active" : ""}`}
        aria-label={compared ? t("Remove from compare") : t("Compare piece")}
        aria-pressed={compared}
        title={compared ? t("Comparing") : t("Compare")}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          cmp.toggle(product.slug);
        }}
      >
        ⇄
      </button>
    </div>
  );
}
