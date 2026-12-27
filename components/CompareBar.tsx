"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/api";
import { mediaUrl } from "@/lib/api";
import { addToCart, openCartDrawer } from "@/lib/cart";
import { useCompare } from "@/lib/compare";
import { rupees, sizeSummary } from "@/lib/format";
import { useT } from "@/lib/prefs";

export function CompareBar({ products }: { products: Product[] }) {
  const t = useT();
  const { slugs, remove, clear } = useCompare();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const items = slugs
    .map((s) => products.find((p) => p.slug === s))
    .filter((p): p is Product => Boolean(p));

  if (items.length === 0) return null;

  return (
    <>
      <div className="compare-bar" role="region" aria-label={t("Compare pieces")}>
        <div className="wrap row between" style={{ gap: 12, flexWrap: "wrap" }}>
          <div className="row" style={{ gap: 10, flexWrap: "wrap" }}>
            <strong className="small">{t("Compare")} ({items.length}/3):</strong>
            {items.map((p) => (
              <span key={p.slug} className="chip compare-chip">
                {p.name}
                <button type="button" onClick={() => remove(p.slug)} aria-label={`${t("Remove")} ${p.name}`}>
                  ✕
                </button>
              </span>
            ))}
          </div>
          <div className="row" style={{ gap: 8 }}>
            <button type="button" className="link-btn small" onClick={clear}>
              {t("Clear")}
            </button>
            <button
              type="button"
              className="btn primary small"
              disabled={items.length < 2}
              onClick={() => setOpen(true)}
            >
              {items.length < 2 ? t("Pick 1 more to compare") : t("Compare now")}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)} role="presentation">
          <div
            className="modal-card compare-modal"
            role="dialog"
            aria-modal="true"
            aria-label={t("Side-by-side comparison")}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="row between" style={{ marginBottom: 14 }}>
              <h2 style={{ margin: 0 }}>{t("Compare pieces")}</h2>
              <button type="button" className="drawer-close" onClick={() => setOpen(false)} aria-label={t("Close")}>
                ✕
              </button>
            </div>
            <div className="compare-table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>{t("Feature")}</th>
                    {items.map((p) => {
                      const img = p.images[0] ?? p.renders[0];
                      return (
                        <th key={p.slug}>
                          <div className="stack" style={{ gap: 8 }}>
                            {img && (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img src={mediaUrl(img.url)} alt={p.name} className="compare-thumb" />
                            )}
                            <Link href={`/shop/${p.slug}`} onClick={() => setOpen(false)}>
                              {p.name}
                            </Link>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{t("Price")}</td>
                    {items.map((p) => (
                      <td key={p.slug} className="price">{rupees(p.price)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>{t("Wood")}</td>
                    {items.map((p) => (
                      <td key={p.slug}>{p.wood_type ?? "—"}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>{t("Category")}</td>
                    {items.map((p) => (
                      <td key={p.slug}>{p.category ?? "—"}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>{t("Dimensions")}</td>
                    {items.map((p) => (
                      <td key={p.slug}>{sizeSummary(p.dimensions_mm) || "—"}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>{t("Availability")}</td>
                    {items.map((p) => (
                      <td key={p.slug}>
                        {p.made_to_order
                          ? `${t("Made to order")}${p.lead_time_days ? ` (~${p.lead_time_days}d)` : ""}`
                          : p.in_stock
                            ? t("Ready to ship")
                            : t("Out of stock")}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td>{t("Action")}</td>
                    {items.map((p) => {
                      const img = p.images[0] ?? p.renders[0];
                      const canAdd = p.made_to_order || p.in_stock;
                      return (
                        <td key={p.slug}>
                          {canAdd ? (
                            <button
                              type="button"
                              className="btn primary small"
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
                              {t("Add to cart")}
                            </button>
                          ) : (
                            <span className="small muted">{t("Out of stock")}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
