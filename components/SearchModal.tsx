"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Product } from "@/lib/api";
import { mediaUrl } from "@/lib/api";
import { rupees } from "@/lib/format";
import { useT } from "@/lib/prefs";
import { VoiceSearch } from "./VoiceSearch";

export function openSearchModal() {
  window.dispatchEvent(new CustomEvent("vriksha-open-search"));
}

export function SearchModal({ products }: { products: Product[] }) {
  const t = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("vriksha-open-search", onOpen);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("vriksha-open-search", onOpen);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const matches = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return products.slice(0, 6);
    return products
      .filter((p) => {
        const hay = [p.name, p.category, p.wood_type, p.short_desc].filter(Boolean).join(" ").toLowerCase();
        return hay.includes(term);
      })
      .slice(0, 6);
  }, [products, q]);

  if (!open) return null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = q.trim();
    setOpen(false);
    router.push(cleaned ? `/shop?q=${encodeURIComponent(cleaned)}` : "/shop");
  }

  return (
    <div className="modal-backdrop" onClick={() => setOpen(false)} role="presentation">
      <div
        className="modal-card search-modal"
        role="dialog"
        aria-modal="true"
        aria-label={t("Search pieces")}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="row between" style={{ marginBottom: 12 }}>
          <strong className="small muted">{t("Search the collection")}</strong>
          <button type="button" className="drawer-close" onClick={() => setOpen(false)} aria-label={t("Close")}>
            ✕
          </button>
        </div>
        <form onSubmit={submit} className="hero-search" style={{ maxWidth: "100%" }}>
          <div className="search-input-wrap">
            <input
              ref={inputRef}
              type="search"
              className="input"
              placeholder={t("Search chairs, temple carvings, teak tables…")}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label={t("Search pieces")}
            />
            <VoiceSearch onTranscript={(text) => setQ(text)} />
          </div>
          <button type="submit" className="btn primary">
            {t("Search")}
          </button>
        </form>

        <div className="search-results stack" style={{ gap: 8, marginTop: 16 }}>
          {matches.length === 0 ? (
            <p className="small muted">{t("No pieces match that search yet.")}</p>
          ) : (
            matches.map((p) => {
              const img = p.images[0] ?? p.renders[0];
              return (
                <Link
                  key={p.slug}
                  href={`/shop/${p.slug}`}
                  className="search-hit"
                  onClick={() => setOpen(false)}
                >
                  {img && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={mediaUrl(img.url)} alt={p.name} className="search-hit-img" />
                  )}
                  <div className="stack" style={{ gap: 2, flex: 1, minWidth: 0 }}>
                    <span className="search-hit-title">{p.name}</span>
                    <span className="small muted">
                      {[p.wood_type, p.category].filter(Boolean).join(" · ")}
                    </span>
                  </div>
                  <span className="price">{rupees(p.price)}</span>
                </Link>
              );
            })
          )}
        </div>

        <div className="row between" style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
          <span className="small muted">{t("Tip: Press Cmd+K / Ctrl+K anytime")}</span>
          <Link
            href={q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop"}
            className="link-btn small"
            onClick={() => setOpen(false)}
          >
            {t("Browse all in Shop →")}
          </Link>
        </div>
      </div>
    </div>
  );
}
