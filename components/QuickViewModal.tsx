"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/api";
import { mediaUrl } from "@/lib/api";
import { addToCart, openCartDrawer } from "@/lib/cart";
import { rupees, sizeSummary } from "@/lib/format";
import { useT } from "@/lib/prefs";
import { toggleWishlist, useWishlist } from "@/lib/wishlist";

export function QuickViewModal() {
  const t = useT();
  const wish = useWishlist();
  const [product, setProduct] = useState<Product | null>(null);
  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const custom = e as CustomEvent<Product>;
      if (custom.detail) {
        setProduct(custom.detail);
        setPhotoIdx(0);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProduct(null);
    };
    window.addEventListener("vriksha-quick-view", onOpen);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("vriksha-quick-view", onOpen);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!product) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [product]);

  if (!product) return null;

  const gallery = [...product.images, ...product.renders];
  const active = gallery[photoIdx] ?? gallery[0];
  const size = sizeSummary(product.dimensions_mm);
  const canAdd = product.made_to_order || product.in_stock;
  const saved = wish.has(product.slug);

  return (
    <div className="modal-backdrop" onClick={() => setProduct(null)} role="presentation">
      <div
        className="modal-card qv-modal"
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="drawer-close qv-close" onClick={() => setProduct(null)} aria-label={t("Close")}>
          ✕
        </button>
        <div className="qv-grid">
          <div className="stack" style={{ gap: 10 }}>
            <div className="qv-main-media">
              {active ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={mediaUrl(active.url)} alt={product.name} />
              ) : (
                <div className="qv-placeholder muted">{t("No photo")}</div>
              )}
            </div>
            {gallery.length > 1 && (
              <div className="row" style={{ gap: 8, overflowX: "auto" }}>
                {gallery.slice(0, 5).map((img, i) => (
                  <button
                    key={img.url}
                    type="button"
                    className={`qv-thumb${i === photoIdx ? " active" : ""}`}
                    onClick={() => setPhotoIdx(i)}
                    aria-label={`${t("Photo")} ${i + 1}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={mediaUrl(img.url)} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="stack" style={{ gap: 12 }}>
            <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
              {product.made_to_order ? (
                <span className="chip">{t("Made to order")}</span>
              ) : product.in_stock ? (
                <span className="chip ok">{t("Ready to ship")}</span>
              ) : (
                <span className="chip">{t("Out of stock")}</span>
              )}
              {product.wood_type && <span className="chip">{product.wood_type}</span>}
            </div>
            <h2 style={{ margin: 0 }}>{product.name}</h2>
            <p className="price" style={{ fontSize: "1.4rem", margin: 0 }}>
              {rupees(product.price)}
            </p>
            {size && (
              <p className="small muted" style={{ margin: 0 }}>
                {t("Size")}: {size}
              </p>
            )}
            {product.lead_time_days ? (
              <p className="small muted" style={{ margin: 0 }}>
                {t("Estimated crafting")}: ~{product.lead_time_days} {t("days")}
              </p>
            ) : null}
            {product.highlights?.length ? (
              <ul className="qv-points">
                {product.highlights.slice(0, 3).map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            ) : null}

            <div className="row" style={{ gap: 10, marginTop: 6 }}>
              {canAdd && (
                <button
                  type="button"
                  className="btn primary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    addToCart({
                      slug: product.slug,
                      name: product.name,
                      price: Number(product.price) || 0,
                      image: active ? mediaUrl(active.url) : null,
                      madeToOrder: product.made_to_order,
                      leadTimeDays: product.lead_time_days,
                    });
                    setProduct(null);
                    openCartDrawer();
                  }}
                >
                  {t("Add to cart")}
                </button>
              )}
              <button
                type="button"
                className="btn outline"
                onClick={() => toggleWishlist(product.slug)}
                aria-pressed={saved}
              >
                {saved ? `♥ ${t("Saved")}` : `♡ ${t("Save")}`}
              </button>
            </div>
            <Link href={`/shop/${product.slug}`} className="link-btn small" onClick={() => setProduct(null)}>
              {t("View full details & 3D →")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
