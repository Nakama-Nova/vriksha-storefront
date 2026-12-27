"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/api";
import { mediaUrl } from "@/lib/api";
import { addToCart, openCartDrawer } from "@/lib/cart";
import { whatsappUrl } from "@/lib/config";
import { rupees } from "@/lib/format";
import { useT } from "@/lib/prefs";
import { useWishlist } from "@/lib/wishlist";

export function openWishlistDrawer() {
  window.dispatchEvent(new CustomEvent("vriksha-open-wishlist"));
}

export function WishlistDrawer({ products, whatsapp }: { products: Product[]; whatsapp?: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const { slugs, ready, count, remove, clear } = useWishlist();

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("vriksha-open-wishlist", onOpen);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("vriksha-open-wishlist", onOpen);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const saved = slugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is Product => Boolean(p));

  const shareText = saved.length
    ? `Hello, I saved these pieces on Vriksha Studios:\n${saved
        .map((p) => `• ${p.name} (${rupees(p.price)})`)
        .join("\n")}`
    : "";

  return (
    <div className="drawer-backdrop" onClick={() => setOpen(false)} role="presentation">
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={t("Saved pieces")}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-head">
          <h2>
            {t("Saved pieces")}
            {count > 0 ? ` (${count})` : ""}
          </h2>
          <button type="button" className="drawer-close" onClick={() => setOpen(false)} aria-label={t("Close")}>
            ✕
          </button>
        </div>

        <div className="drawer-body">
          {!ready ? (
            <p className="muted">{t("Loading…")}</p>
          ) : saved.length === 0 ? (
            <div className="stack" style={{ gap: 14, alignItems: "flex-start" }}>
              <p className="muted">{t("No saved pieces yet. Tap the heart on any piece to save it for later.")}</p>
              <Link href="/shop" className="btn primary" onClick={() => setOpen(false)}>
                {t("Browse the shop")}
              </Link>
            </div>
          ) : (
            <div className="stack" style={{ gap: 14 }}>
              {saved.map((p) => {
                const img = p.images[0] ?? p.renders[0];
                const canAdd = p.made_to_order || p.in_stock;
                return (
                  <div className="drawer-item" key={p.slug}>
                    {img && (
                      <Link href={`/shop/${p.slug}`} className="drawer-thumb" onClick={() => setOpen(false)}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={mediaUrl(img.url)} alt={p.name} />
                      </Link>
                    )}
                    <div className="stack" style={{ gap: 4, flex: 1, minWidth: 0 }}>
                      <Link href={`/shop/${p.slug}`} className="drawer-title" onClick={() => setOpen(false)}>
                        {p.name}
                      </Link>
                      <span className="small muted">
                        {rupees(p.price)}
                        {p.wood_type ? ` · ${p.wood_type}` : ""}
                      </span>
                      <div className="row between" style={{ marginTop: 4 }}>
                        {canAdd ? (
                          <button
                            type="button"
                            className="btn outline small"
                            onClick={() => {
                              addToCart({
                                slug: p.slug,
                                name: p.name,
                                price: Number(p.price) || 0,
                                image: img ? mediaUrl(img.url) : null,
                                madeToOrder: p.made_to_order,
                                leadTimeDays: p.lead_time_days,
                              });
                              setOpen(false);
                              openCartDrawer();
                            }}
                          >
                            {t("Move to cart")}
                          </button>
                        ) : (
                          <span className="small muted">{t("Out of stock")}</span>
                        )}
                        <button type="button" className="link-btn small" onClick={() => remove(p.slug)}>
                          {t("Remove")}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {ready && saved.length > 0 && (
          <div className="drawer-foot stack" style={{ gap: 10 }}>
            {whatsappUrl(shareText, whatsapp) && (
              <a
                href={whatsappUrl(shareText, whatsapp)!}
                target="_blank"
                rel="noopener noreferrer"
                className="btn outline block"
              >
                {t("Share saved list on WhatsApp")}
              </a>
            )}
            <button type="button" className="link-btn small" onClick={clear}>
              {t("Clear saved list")}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
