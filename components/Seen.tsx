"use client";

import { useEffect } from "react";
import { rememberPiece } from "@/lib/seen";

/** Notes (in this browser only) that this piece was looked at. Draws nothing. */
export function Seen({ slug }: { slug: string }) {
  useEffect(() => rememberPiece(slug), [slug]);
  return null;
}
