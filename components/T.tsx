"use client";

import { useT } from "@/lib/prefs";
import type { Vars } from "@/lib/i18n";

/** One piece of text in the visitor's language, usable from server components. The English text is the key. */
export function T({ k, v }: { k: string; v?: Vars }) {
  return useT()(k, v);
}
