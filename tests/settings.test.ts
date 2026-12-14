import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let site: typeof import("@/lib/settings");
beforeEach(async () => {
  vi.resetModules();
  site = await import("@/lib/settings");
});
afterEach(() => vi.unstubAllGlobals());

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body }) as Response;
const down = () => vi.fn().mockRejectedValue(new TypeError("network"));

const saved = {
  name: "Vriksha Woodworks",
  tagline: null,
  address: "12 Temple Road",
  phone: "+91 90000 11111",
  email: null,
  gst_registered: true,
  whatsapp: "919000011111",
  upi_id: null,
  upi_name: null,
  pay_phone: null,
  min_online_payment: 250,
  report_within_hours: 72,
  refund_within_days: 10,
  privacy_reply_days: 15,
  policy_updated: "2027-01-05",
  announcement_default: null,
  trust_points: null,
};

describe("what the shop has saved on its server", () => {
  it("replaces the built-in words, and leaves the ones nobody filled in", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok(saved)));
    const s = await site.getSite();
    expect(s.shop).toMatchObject({ name: "Vriksha Woodworks", address: "12 Temple Road", phone: "+91 90000 11111", gstRegistered: true });
    expect(s.shop.email).toBe("info@vrikshastudios.com");
    expect(s.policy).toEqual({ updated: "5 January 2027", reportWithinHours: 72, refundWithinDays: 10, privacyReplyDays: 15 });
    expect(s.whatsapp).toBe("919000011111");
    expect(s.minOnlinePayment).toBe(250);
    expect(s.announcement).toBe(site.USUAL_LINE);
    expect(s.trustPoints).toBeNull();
  });
  it("keeps the page's own date when the saved change is older", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok({ ...saved, policy_updated: "2020-01-01" })));
    expect((await site.getSite()).policy.updated).toBe("11 December 2026");
  });
  it("uses today's values when the server cannot be reached", async () => {
    vi.stubGlobal("fetch", down());
    const s = await site.getSite();
    expect(s.policy.reportWithinHours).toBe(48);
    expect(s.minOnlinePayment).toBe(100);
    expect(s.shop.name).toBe("Vriksha Studios");
  });
  it("keeps the last saved values through an outage", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok(saved)));
    await site.getSite();
    vi.stubGlobal("fetch", down());
    expect((await site.getSite()).policy.refundWithinDays).toBe(10);
  });
  it("ignores an answer that is not the settings", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok({})));
    expect((await site.getSite()).policy.refundWithinDays).toBe(7);
  });
});
