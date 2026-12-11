// The pieces this browser has looked at, newest first. It stays on the device; the slugs are sent to the shop
// only to pick suggestions, and the shop keeps nothing.

const KEY = "vriksha-seen";
const MOST = 8;

export function seenPieces(): string[] {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(kept) ? kept.filter((s) => typeof s === "string").slice(0, MOST) : [];
  } catch {
    return [];
  }
}

export function rememberPiece(slug: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([slug, ...seenPieces().filter((s) => s !== slug)].slice(0, MOST)));
  } catch {}
}
