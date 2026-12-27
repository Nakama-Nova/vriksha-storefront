"use client";

import { useT } from "@/lib/prefs";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { openCartDrawer, useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { openSearchModal } from "./SearchModal";
import { openWishlistDrawer } from "./WishlistDrawer";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/custom", label: "Custom orders" },
  { href: "/journal", label: "Journal" },
  { href: "/track", label: "Track order" },
  { href: "/account", label: "My account" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const { count } = useCart();
  const { count: wishCount } = useWishlist();
  const t = useT();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  // Escape closes the phone menu, and the menu never stays open on the next page
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="header">
      {(["left", "right"] as const).map((edge) => (
        <Image key={edge} src="/carvings/bracket.webp" alt="" width={1000} height={852} priority className={`corner-bracket ${edge}`} aria-hidden="true" />
      ))}
      <div className="wrap">
        <Link href="/" className="logo" aria-label="Vriksha Studios home">
          <Image src="/brand/logo.png" alt="Vriksha Studios" width={600} height={792} priority className="logo-img" />
        </Link>
        <nav id="main-nav" className={`nav${open ? " open" : ""}`} aria-label="Main">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={path === l.href || path.startsWith(`${l.href}/`) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {t(l.label)}
            </Link>
          ))}
        </nav>
        <div className="row">
          <button
            type="button"
            className="cart-link header-icon-btn"
            onClick={() => {
              setOpen(false);
              openSearchModal();
            }}
            aria-label={t("Search")}
            title={`${t("Search")} (⌘K)`}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span className="hide-sm">{t("Search")}</span>
          </button>
          <button
            type="button"
            className="cart-link header-icon-btn"
            onClick={() => {
              setOpen(false);
              openWishlistDrawer();
            }}
            aria-label={`${t("Saved pieces")}, ${wishCount}`}
            title={t("Saved pieces")}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21s-7-4.35-9.33-8.36C.77 9.4 2.38 5 6.3 5c2.14 0 3.7 1.15 4.7 2.55C12 6.15 13.56 5 15.7 5c3.92 0 5.53 4.4 3.63 7.64C19 16.65 12 21 12 21z" />
            </svg>
            {wishCount > 0 && <span className="cart-count">{wishCount}</span>}
          </button>
          <Link
            href="/cart"
            className="cart-link"
            onClick={(e) => {
              setOpen(false);
              if (path !== "/cart" && path !== "/checkout") {
                e.preventDefault();
                openCartDrawer();
              }
            }}
            aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 4h2.500l2.200 11h10.100l2-8H6.200M9.500 20a.5.5 0 1 0 0-.01M17 20a.5.5 0 1 0 0-.01" />
            </svg>
            <span>{t("Cart")}</span>
            {count > 0 && <span className="cart-count">{count}</span>}
          </Link>
          <button
            type="button"
            className="btn outline menu-btn"
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {t(open ? "Close" : "Menu")}
          </button>
        </div>
      </div>
    </header>
  );
}
