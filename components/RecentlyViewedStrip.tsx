"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Product } from "@/lib/api";
import { mediaUrl } from "@/lib/api";
import { rupees } from "@/lib/format";
import { useT } from "@/lib/prefs";
import { seenPieces } from "@/lib/seen";

const EMPTY: string[] = [];
let lastRaw: string | null = null;
let lastVal: string[] = EMPTY;
const getSnapshot = () => {
  try {
    const raw = localStorage.getItem("vriksha-seen");
    if (raw === lastRaw) return lastVal;
    lastRaw = raw;
    lastVal = seenPieces();
    return lastVal;
  } catch {
    return EMPTY;
  }
};
const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

export function RecentlyViewedStrip({ products }: { products: Product[] }) {
  const t = useT();
  const slugs = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);

  const items = slugs
    .map((s) => products.find((p) => p.slug === s))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 4);

  if (items.length === 0) return null;

  return (
    <section className="stack" style={{ gap: 14, marginTop: 24 }} aria-label={t("Recently viewed")}>
      <h2 style={{ fontSize: "1.35rem", margin: 0 }}>{t("Recently viewed")}</h2>
      <div className="recent-grid">
        {items.map((p) => {
          const img = p.images[0] ?? p.renders[0];
          return (
            <Link key={p.slug} href={`/shop/${p.slug}`} className="recent-card">
              {img && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={mediaUrl(img.url)} alt={p.name} className="recent-img" />
              )}
              <div className="stack" style={{ gap: 2, minWidth: 0 }}>
                <span className="recent-title">{p.name}</span>
                <span className="price small">{rupees(p.price)}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
