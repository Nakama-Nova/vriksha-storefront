import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { API_URL } from "@/lib/config";

vi.mock("server-only", () => ({}));

const card = (over: object = {}) => ({
  slug: "teak-week", title: "Teak week", summary: "New teak in.", date: "2026-12-05",
  tags: ["Wood"], cover_url: "/media/journal/a.webp", cover_alt: "Planks", minutes: 1, ...over,
});
const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body }) as Response;
const fail = (status: number) => ({ ok: false, status, json: async () => ({ detail: "x" }) }) as Response;
const down = () => vi.fn().mockRejectedValue(new TypeError("network"));

let api: typeof import("@/lib/api");
beforeEach(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-20T10:00:00Z"));
  vi.resetModules();
  api = await import("@/lib/api");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("journal posts from the shop's server", () => {
  it("keeps the last good list through an outage", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok([card()])));
    expect(await api.getJournal()).toHaveLength(1);
    vi.stubGlobal("fetch", down());
    expect(await api.getJournal()).toHaveLength(1);
  });
  it("throws rather than hand out an empty list, so the last good page stays", async () => {
    vi.stubGlobal("fetch", down());
    await expect(api.getJournal()).rejects.toThrow(/Cannot reach/);
  });
  it("builds with no server, showing no shop posts", async () => {
    vi.stubEnv("NEXT_PHASE", "phase-production-build");
    vi.stubGlobal("fetch", down());
    expect(await api.getJournal()).toEqual([]);
  });
  it("drops a post the server says is gone, and keeps one through an outage", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok({ ...card(), body: "Hi" })));
    await api.getJournalEntry("teak-week");
    vi.stubGlobal("fetch", down());
    expect((await api.getJournalEntry("teak-week"))?.body).toBe("Hi");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(fail(404)));
    expect(await api.getJournalEntry("teak-week")).toBeNull();
    vi.stubGlobal("fetch", down());
    await expect(api.getJournalEntry("teak-week")).rejects.toBeDefined();
  });
});

describe("the Journal list", () => {
  it("shows shop posts with the shop server's photo address", async () => {
    const journal = await import("@/lib/journal");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok([card()])));
    const post = (await journal.getPosts()).find((p) => p.slug === "teak-week");
    expect(post?.description).toBe("New teak in.");
    expect(post?.cover).toBe(`${API_URL}/media/journal/a.webp`);
  });
  it("puts both kinds newest first, and a file post wins a shared address", async () => {
    const { mergePosts } = await import("@/lib/journal");
    const p = (slug: string, date: string, title = slug) => ({ slug, date, title, description: "", minutes: 1 });
    const merged = mergePosts([p("a", "2026-01-01"), p("b", "2026-03-01")], [p("c", "2026-02-01"), p("a", "2026-09-01", "copy")]);
    expect(merged.map((x) => x.title)).toEqual(["b", "c", "a"]);
  });
});

describe("a shop post's text", () => {
  const render = async (text: string) => {
    const { JournalBody } = await import("@/components/JournalBody");
    return renderToStaticMarkup(createElement(JournalBody, { text }));
  };
  it("shows headings, lists, links and the post's photos", async () => {
    const html = await render("# Big\n\n- one\n\n[shop](/shop) [out](https://x.in/a)\n\n![planks](/media/journal/a.webp)");
    expect(html).toContain("<h2>Big</h2>");
    expect(html).toContain("<li>one</li>");
    expect(html).toContain('href="/shop"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain(`src="${API_URL}/media/journal/a.webp"`);
  });
  it("never runs raw HTML or follows other kinds of address", async () => {
    const html = await render('<script>x()</script> <img src=x onerror=y>\n\n[a](javascript:x) [b](//evil.com) [c](mailto:a@b.c) ![d](https://evil.com/p.png) www.evil.com');
    expect(html).not.toMatch(/<script|<img|<a /);
  });
});
