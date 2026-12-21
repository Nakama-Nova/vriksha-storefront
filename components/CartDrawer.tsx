"use client";

import { T } from "@/components/T";
import { useT } from "@/lib/prefs";
import Link from "next/link";
import { useEffect } from "react";
import { closeCartDrawer, useCart, useCartDrawer } from "@/lib/cart";
import { rupees } from "@/lib/format";

export function CartDrawer() {
  const open = useCartDrawer();
  const { items, ready, count, total, setQuantity, remove } = useCart();
  const t = useT();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCartDrawer();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="drawer-backdrop" onClick={closeCartDrawer} role="presentation">
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={t("Your cart")}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-head">
          <h2>
            <T k="Your cart" />
            {count > 0 ? ` (${count})` : ""}
          </h2>
          <button type="button" className="drawer-close" onClick={closeCartDrawer} aria-label={t("Close")}>
            ✕
          </button>
        </div>

        <div className="drawer-body">
          {!ready ? (
            <p className="muted"><T k="Loading…" /></p>
          ) : items.length === 0 ? (
            <div className="stack" style={{ gap: 14, alignItems: "flex-start" }}>
              <p className="muted"><T k="Your cart is empty." /></p>
              <Link href="/shop" className="btn primary" onClick={closeCartDrawer}>
                <T k="Browse the shop" />
              </Link>
            </div>
          ) : (
            <div className="stack" style={{ gap: 14 }}>
              {items.map((item) => (
                <div className="drawer-item" key={item.slug}>
                  {item.image && (
                    <Link href={`/shop/${item.slug}`} className="drawer-thumb" onClick={closeCartDrawer}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image} alt={item.name} />
                    </Link>
                  )}
                  <div className="stack" style={{ gap: 4, flex: 1, minWidth: 0 }}>
                    <Link href={`/shop/${item.slug}`} className="drawer-title" onClick={closeCartDrawer}>
                      {item.name}
                    </Link>
                    <span className="small muted">
                      {rupees(item.price)}
                      {item.madeToOrder ? ` · ${t("Made to order")}` : ""}
                    </span>
                    <div className="row between" style={{ marginTop: 4 }}>
                      <div className="qty" role="group" aria-label={t("Quantity")}>
                        <button
                          type="button"
                          aria-label={t("Fewer")}
                          onClick={() => (item.quantity <= 1 ? remove(item.slug) : setQuantity(item.slug, item.quantity - 1))}
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={t("More")}
                          onClick={() => setQuantity(item.slug, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button type="button" className="link-btn small" onClick={() => remove(item.slug)}>
                        <T k="Remove" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {ready && items.length > 0 && (
          <div className="drawer-foot stack" style={{ gap: 10 }}>
            <div className="sum-row total">
              <span><T k="Total" /></span>
              <span>{rupees(total)}</span>
            </div>
            <p className="small muted"><T k="Nothing is charged now. We call to confirm before any payment." /></p>
            <Link href="/checkout" className="btn primary block" onClick={closeCartDrawer}>
              <T k="Proceed to checkout" />
            </Link>
            <div className="row between">
              <Link href="/cart" className="link-btn small" onClick={closeCartDrawer}>
                <T k="View full cart" />
              </Link>
              <button type="button" className="link-btn small" onClick={closeCartDrawer}>
                <T k="Keep browsing" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
