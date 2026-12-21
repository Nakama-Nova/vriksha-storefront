"use client";

import { useT } from "@/lib/prefs";
import { useState } from "react";
import { mediaUrl, type Product } from "@/lib/api";
import { openCartDrawer, useCart } from "@/lib/cart";
import { trackEvent } from "@/lib/track";

export function QuickAdd({ product }: { product: Product }) {
  const t = useT();
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const soldOut = !product.made_to_order && !product.in_stock;

  if (soldOut) return null;

  function onQuickAdd() {
    const photo = product.images[0] ?? product.renders[0];
    add(
      {
        slug: product.slug,
        name: product.name,
        price: Number(product.price),
        image: photo ? mediaUrl(photo.url) : null,
        madeToOrder: product.made_to_order,
        leadTimeDays: product.lead_time_days,
      },
      1,
    );
    setAdded(true);
    openCartDrawer();
    trackEvent("add_to_cart");
  }

  return (
    <button type="button" className="btn outline pc-quick-add" onClick={onQuickAdd}>
      {added ? `✓ ${t("Added to cart")}` : t("Add to cart")}
    </button>
  );
}
