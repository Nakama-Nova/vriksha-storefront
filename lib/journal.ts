// The Journal (blog). Posts come from two places:
//  - the shop's server: written by the owner and managers on its /site/admin page (see lib/api.ts), and
//  - .mdx files in content/journal that start with
//      export const post = { title, description, date, tags }
//    where the file name is the post's address: content/journal/care-for-carved-wood.mdx
//    is /journal/care-for-carved-wood.
// Server-side only (reads the file system).

import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { createElement, type ComponentType } from "react";
import { JournalBody } from "@/components/JournalBody";
import { getJournal, getJournalEntry, mediaUrl, type JournalCard } from "@/lib/api";

export type PostMeta = {
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  tags?: string[];
  cover?: string; // path under /public, e.g. "/journal/teak.webp", or a full address on the shop's server
  coverAlt?: string;
  draft?: boolean; // drafts show in `npm run dev` only, never in production
};

export type Post = PostMeta & { slug: string; minutes: number };

const DIR = path.join(process.cwd(), "content", "journal");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function slugs(): Promise<string[]> {
  const files = await fs.readdir(DIR).catch(() => []);
  return files.filter((f) => f.endsWith(".mdx") && SLUG.test(f.slice(0, -4))).map((f) => f.slice(0, -4));
}

async function load(slug: string): Promise<{ post: Post; Body: ComponentType } | null> {
  if (!SLUG.test(slug)) return null;
  try {
    const mod = (await import(`@/content/journal/${slug}.mdx`)) as { default: ComponentType; post: PostMeta };
    const raw = await fs.readFile(path.join(DIR, `${slug}.mdx`), "utf8");
    const words = raw.split(/\s+/).filter(Boolean).length;
    const post: Post = { ...mod.post, slug, minutes: Math.max(1, Math.round(words / 200)) };
    if (post.draft && process.env.NODE_ENV === "production") return null;
    return { post, Body: mod.default };
  } catch {
    return null;
  }
}

/** The posts that are files in this repository. */
export async function getFilePosts(): Promise<Post[]> {
  const all = await Promise.all((await slugs()).map(load));
  return all.flatMap((p) => (p ? [p.post] : []));
}

const fromShop = (c: JournalCard): Post => ({
  slug: c.slug,
  title: c.title,
  description: c.summary,
  date: c.date,
  tags: c.tags,
  cover: c.cover_url ? mediaUrl(c.cover_url) : undefined,
  coverAlt: c.cover_alt ?? undefined,
  minutes: c.minutes,
});

/** Both kinds, newest first. A file post wins if both have the same address. */
export function mergePosts(files: Post[], shop: Post[]): Post[] {
  const taken = new Set(files.map((p) => p.slug));
  return [...files, ...shop.filter((p) => !taken.has(p.slug))].sort((a, b) => b.date.localeCompare(a.date));
}

/** All published posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  const [files, shop] = await Promise.all([getFilePosts(), getJournal()]);
  return mergePosts(files, shop.map(fromShop));
}

/** One post and its body, or null if it does not exist. */
export async function getPost(slug: string): Promise<{ post: Post; Body: ComponentType } | null> {
  if (!SLUG.test(slug)) return null;
  const file = await load(slug);
  if (file) return file;
  const entry = await getJournalEntry(slug);
  if (!entry) return null;
  return { post: fromShop(entry), Body: () => createElement(JournalBody, { text: entry.body }) };
}

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
