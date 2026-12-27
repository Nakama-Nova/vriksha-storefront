"use client";

import { useEffect, useState } from "react";
import { addToCart, openCartDrawer } from "@/lib/cart";
import { rupees } from "@/lib/format";
import { useT } from "@/lib/prefs";

export function StickyProductBar({
  slug,
  name,
  price,
  image,
  madeToOrder,
  leadTimeDays,
  inStock,
}: {
  slug: string;
  name: string;
  price: number | string;
  image?: string | null;
  madeToOrder: boolean;
  leadTimeDays?: number | null;
  inStock: boolean;
}) {
  const t = useT();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible || (!madeToOrder && !inStock)) return null;

  return (
    <div className="sticky-pd-bar" role="region" aria-label={t("Quick purchase")}>
      <div className="wrap row between" style={{ gap: 12 }}>
        <div className="stack" style={{ gap: 2, minWidth: 0 }}>
          <strong className="sticky-pd-title">{name}</strong>
          <span className="price">{rupees(price)}</span>
        </div>
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            addToCart({ slug, name, price: Number(price) || 0, image: image ?? null, madeToOrder, leadTimeDays: leadTimeDays ?? null });
            openCartDrawer();
          }}
        >
          {t("Add to cart")}
        </button>
      </div>
    </div>
  );
}
