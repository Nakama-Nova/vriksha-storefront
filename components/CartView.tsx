"use client";

import { useT } from "@/lib/prefs";
import Link from "next/link";
import { useState } from "react";
import { validatePromo, type PromoValidation } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { rupees } from "@/lib/format";
import { DeliveryCheck } from "./DeliveryCheck";
import { Photo } from "./Photo";

export function CartView() {
  const { items, ready, total, count, setQuantity, remove } = useCart();
  const t = useT();
  const [deliverable, setDeliverable] = useState<boolean | null>(null);
  const [promoCode, setPromoCode] = useState("");
  const [promo, setPromo] = useState<PromoValidation | null>(null);
  const [promoBusy, setPromoBusy] = useState(false);

  async function applyPromo() {
    if (!promoCode.trim()) return;
    setPromoBusy(true);
    try {
      setPromo(await validatePromo(promoCode.trim(), total));
    } catch {
      setPromo({ valid: false, discount_amount: 0, message: "Could not check promo code." });
    } finally {
      setPromoBusy(false);
    }
  }

  if (!ready) return <p className="muted">{t("Loading your cart…")}</p>;
  if (!items.length) {
    return (
      <div className="card warm stack" style={{ alignItems: "flex-start" }}>
        <p>{t("Your cart is empty.")}</p>
        <Link href="/shop" className="btn primary">
          {t("Browse the shop")}
        </Link>
      </div>
    );
  }

  const hasBespoke = items.some((i) => i.madeToOrder);
  // Pieces are built one after another by the same workshop, so the order is ready when the slowest piece is.
  const makingDays = Math.max(0, ...items.filter((i) => i.madeToOrder).map((i) => i.leadTimeDays ?? 0));
  const discount = promo?.valid ? Math.min(total, promo.discount_amount) : 0;
  const finalTotal = Math.max(0, total - discount);
  return (
    <div className="two-col">
      <div>
        {items.map((i) => (
          <div className="cart-row" key={i.slug}>
            {/* The cart stores the photo's full address; the link next to it already names the piece, so no alt text */}
            <Photo image={i.image ? { url: i.image, alt: "" } : null} name="" sizes="96px" placeholder="" />
            <div className="stack" style={{ gap: 6 }}>
              <Link href={`/shop/${i.slug}`} style={{ fontWeight: 600, textDecoration: "none" }}>
                {i.name}
              </Link>
              {i.madeToOrder && (
                <span className="chip" style={{ alignSelf: "flex-start" }}>
                  {t("Made to order")}{i.leadTimeDays ? ` · ${t("about {n} days", { n: i.leadTimeDays })}` : ""}
                </span>
              )}
              <button type="button" className="link-btn small" style={{ alignSelf: "flex-start" }} onClick={() => remove(i.slug)}>
                {t("Remove")}
              </button>
            </div>
            <div className="cart-end stack" style={{ alignItems: "flex-end", gap: 8 }}>
              <span className="price">{rupees(i.price * i.quantity)}</span>
              <div className="qty" role="group" aria-label={`${t("Quantity")}: ${i.name}`}>
                <button type="button" aria-label={t("Fewer")} onClick={() => setQuantity(i.slug, i.quantity - 1)}>
                  −
                </button>
                <span>{i.quantity}</span>
                <button type="button" aria-label={t("More")} onClick={() => setQuantity(i.slug, i.quantity + 1)}>
                  +
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <aside className="card warm stack" aria-label={t("Order summary")}>
        <h2 style={{ fontSize: "1.7rem" }}>{t("Order summary")}</h2>
        <div className="sum-row">
          <span className="muted">
            {t("Subtotal")} ({count})
          </span>
          <span>{rupees(total)}</span>
        </div>
        {makingDays > 0 && (
          <div className="sum-row">
            <span className="muted">{t("Making time")}</span>
            <span>{t("about {n} days", { n: makingDays })}</span>
          </div>
        )}
        <div className="sum-row">
          <span className="muted">{t("Delivery")}</span>
          <span>{t("Confirmed when we call")}</span>
        </div>
        {discount > 0 && (
          <div className="sum-row" style={{ color: "var(--ok)" }}>
            <span>Promo ({promo?.code})</span>
            <span>−{rupees(discount)}</span>
          </div>
        )}
        <div className="sum-row total">
          <span>{t("Total")}</span>
          <span>{rupees(finalTotal)}</span>
        </div>
        {hasBespoke && finalTotal > 0 && (
          <div className="sum-row small">
            <span className="muted">{t("Est. 30% advance (after call)")}</span>
            <strong>{rupees(Math.round(finalTotal * 0.3))}</strong>
          </div>
        )}
        <div className="stack" style={{ gap: 6 }}>
          <div className="row" style={{ gap: 8 }}>
            <input
              type="text"
              className="input"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              placeholder={t("Promo code")}
              aria-label={t("Promo code")}
              style={{ flex: 1 }}
            />
            <button type="button" className="btn outline" onClick={applyPromo} disabled={promoBusy || !promoCode.trim()}>
              {promoBusy ? "…" : t("Apply")}
            </button>
          </div>
          {promo && (
            <p className="small" style={{ color: promo.valid ? "var(--ok)" : "var(--bad)", margin: 0 }}>
              {promo.message}
            </p>
          )}
        </div>
        <DeliveryCheck onResult={setDeliverable} />
        <Link
          href="/checkout"
          className="btn primary block"
          aria-disabled={deliverable === false}
          style={deliverable === false ? { pointerEvents: "none", opacity: 0.55 } : undefined}
        >
          {t("Continue to checkout")}
        </Link>
        <p className="small muted">
          {t("Nothing is charged online. We confirm your order by phone or WhatsApp.")}{" "}
          {t(hasBespoke ? "Then you pay an advance by UPI." : "Then you pay by UPI or cash on delivery.")}
        </p>
        <Link href="/shop" className="small" style={{ textAlign: "center" }}>
          {t("Keep browsing")}
        </Link>
      </aside>
    </div>
  );
}
