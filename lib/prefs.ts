"use client";

// The visitor's language and text size. The <html> tag is the one source of truth
// (lang and data-text), set before the first paint by BOOT in the layout and changed here.
import { useCallback, useSyncExternalStore } from "react";
import { translate, type Lang, type Vars } from "./i18n";

export type TextSize = "normal" | "large" | "xlarge";

const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {} // storage blocked: the choice lasts until the page is reloaded
  listeners.forEach((l) => l());
}

export function setLang(lang: Lang) {
  document.documentElement.lang = lang;
  save("vriksha-lang", lang);
}

export function setTextSize(size: TextSize) {
  document.documentElement.dataset.text = size;
  save("vriksha-text", size);
}

// ponytail: pages are served in English and switched in the browser, so they stay cached. Put the language in the
// address (/te/shop) if Google should list the translated pages.
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, () => document.documentElement.lang as Lang, () => "en" as Lang);
}

export function useTextSize(): TextSize {
  return useSyncExternalStore(subscribe, () => (document.documentElement.dataset.text as TextSize) || "normal", () => "normal" as TextSize);
}

export function useT() {
  const lang = useLang();
  return useCallback((key: string, vars?: Vars) => translate(lang, key, vars), [lang]);
}
