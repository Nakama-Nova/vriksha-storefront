"use client";

import { T } from "@/components/T";
import { useT } from "@/lib/prefs";
import Link from "next/link";
import { useEffect, useState } from "react";
import { validatePromo, type PromoValidation } from "@/lib/api";
import { closeCartDrawer, useCart, useCartDrawer } from "@/lib/cart";
import { whatsappUrl } from "@/lib/config";
import { rupees } from "@/lib/format";

export function CartDrawer({ whatsapp }: { whatsapp?: string }) {
  const open = useCartDrawer();
  const { items, ready, count, total, setQuantity, remove } = useCart();
  const t = useT();
  const [promoCode, setPromoCode] = useState("");
  const [promo, setPromo] = useState<PromoValidation | null>(null);
  const [promoBusy, setPromoBusy] = useState(false);

  async function applyPromo() {
    if (!promoCode.trim()) return;
    setPromoBusy(true);
    try {
      setPromo(await validatePromo(promoCode.trim(), total));
    } catch {
      setPromo({ valid: false, discount_amount: 0, message: t("Could not check promo code.") });
    } finally {
      setPromoBusy(false);
    }
  }

  const discount = promo?.valid ? Math.min(total, promo.discount_amount) : 0;
  const finalTotal = Math.max(0, total - discount);
  const quoteText = items.length
    ? `Hello, here is my Vriksha Studios selection:\n${items
        .map((i) => `• ${i.name} × ${i.quantity} (${rupees(i.price * i.quantity)})`)
        .join("\n")}\nTotal: ${rupees(finalTotal)}`
    : "";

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
            <div className="row" style={{ gap: 6 }}>
              <input
                className="input"
                type="text"
                placeholder={t("Promo code")}
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                aria-label={t("Promo code")}
                style={{ flex: 1, padding: "8px 10px" }}
              />
              <button
                type="button"
                className="btn outline small"
                onClick={applyPromo}
                disabled={promoBusy || !promoCode.trim()}
              >
                {promoBusy ? "…" : t("Apply")}
              </button>
            </div>
            {promo && (
              <p className="small" style={{ color: promo.valid ? "var(--ok)" : "var(--bad)", margin: 0 }}>
                {promo.message}
              </p>
            )}
            {discount > 0 && (
              <div className="sum-row small" style={{ color: "var(--ok)" }}>
                <span>{t("Promo")} ({promo?.code})</span>
                <span>−{rupees(discount)}</span>
              </div>
            )}
            <div className="sum-row total">
              <span><T k="Total" /></span>
              <span>{rupees(finalTotal)}</span>
            </div>
            <p className="small muted"><T k="Nothing is charged now. We call to confirm before any payment." /></p>
            <Link href="/checkout" className="btn primary block" onClick={closeCartDrawer}>
              <T k="Proceed to checkout" />
            </Link>
            {whatsappUrl(quoteText, whatsapp) && (
              <a
                href={whatsappUrl(quoteText, whatsapp)!}
                target="_blank"
                rel="noopener noreferrer"
                className="btn outline block"
              >
                <T k="Share quote on WhatsApp" />
              </a>
            )}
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
