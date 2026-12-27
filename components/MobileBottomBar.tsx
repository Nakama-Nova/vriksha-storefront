"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { openCartDrawer, useCart } from "@/lib/cart";
import { useT } from "@/lib/prefs";
import { useWishlist } from "@/lib/wishlist";
import { openSearchModal } from "./SearchModal";
import { openWishlistDrawer } from "./WishlistDrawer";

export function MobileBottomBar() {
  const t = useT();
  const path = usePathname();
  const { count: cartCount } = useCart();
  const { count: wishCount } = useWishlist();

  return (
    <nav className="mobile-bar" aria-label={t("Quick navigation")}>
      <Link href="/" className={path === "/" ? "active" : undefined}>
        <span aria-hidden="true">🏠</span>
        <span>{t("Home")}</span>
      </Link>
      <Link href="/shop" className={path.startsWith("/shop") ? "active" : undefined}>
        <span aria-hidden="true">🪑</span>
        <span>{t("Shop")}</span>
      </Link>
      <button type="button" onClick={openSearchModal}>
        <span aria-hidden="true">🔍</span>
        <span>{t("Search")}</span>
      </button>
      <button type="button" onClick={openWishlistDrawer}>
        <span aria-hidden="true">♡</span>
        <span>{t("Saved")}</span>
        {wishCount > 0 && <span className="mb-badge">{wishCount}</span>}
      </button>
      <button
        type="button"
        onClick={() => {
          if (path !== "/cart" && path !== "/checkout") {
            openCartDrawer();
          }
        }}
      >
        <span aria-hidden="true">🛒</span>
        <span>{t("Cart")}</span>
        {cartCount > 0 && <span className="mb-badge">{cartCount}</span>}
      </button>
    </nav>
  );
}
