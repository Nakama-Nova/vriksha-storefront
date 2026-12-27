"use client";

import { useEffect, useState } from "react";

const KEY = "vriksha-wishlist";
const EVENT = "vriksha-wishlist";

function read(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((s): s is string => typeof s === "string") : [];
  } catch {
    return [];
  }
}

function write(slugs: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(slugs));
  } catch {}
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function toggleWishlist(slug: string): boolean {
  const cur = read();
  const exists = cur.includes(slug);
  const next = exists ? cur.filter((s) => s !== slug) : [slug, ...cur];
  write(next);
  return !exists;
}

export function removeWishlist(slug: string) {
  write(read().filter((s) => s !== slug));
}

export function clearWishlist() {
  write([]);
}

export function useWishlist() {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setSlugs(read());
      setReady(true);
    };
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return {
    slugs,
    ready,
    count: slugs.length,
    has: (slug: string) => slugs.includes(slug),
    toggle: toggleWishlist,
    remove: removeWishlist,
    clear: clearWishlist,
  };
}
