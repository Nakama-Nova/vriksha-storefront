"use client";

import { useEffect, useState } from "react";

const KEY = "vriksha-compare";
const EVENT = "vriksha-compare";
export const MAX_COMPARE = 3;

function read(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((s): s is string => typeof s === "string").slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
}

function write(slugs: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(slugs.slice(0, MAX_COMPARE)));
  } catch {}
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function toggleCompare(slug: string): { added: boolean; full: boolean } {
  const cur = read();
  if (cur.includes(slug)) {
    write(cur.filter((s) => s !== slug));
    return { added: false, full: false };
  }
  if (cur.length >= MAX_COMPARE) {
    return { added: false, full: true };
  }
  write([...cur, slug]);
  return { added: true, full: false };
}

export function removeCompare(slug: string) {
  write(read().filter((s) => s !== slug));
}

export function clearCompare() {
  write([]);
}

export function useCompare() {
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setSlugs(read());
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
    count: slugs.length,
    has: (slug: string) => slugs.includes(slug),
    toggle: toggleCompare,
    remove: removeCompare,
    clear: clearCompare,
  };
}
