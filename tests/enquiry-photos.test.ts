import { afterEach, describe, expect, it, vi } from "vitest";
import { sendEnquiryPhotos } from "@/lib/api";

describe("pictures with a custom request", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sends at most five and counts the ones that fail", async () => {
    const fetch = vi.fn().mockImplementation(async () => new Response("{}", { status: 201 })); // a body can be read once
    fetch.mockResolvedValueOnce(new Response("{}", { status: 413 }));
    vi.stubGlobal("fetch", fetch);
    const photos = [1, 2, 3, 4, 5, 6].map((n) => new File(["x"], `${n}.jpg`, { type: "image/jpeg" }));
    expect(await sendEnquiryPhotos("ORD-2026-0001", "9812345670", photos)).toBe(1);
    expect(fetch).toHaveBeenCalledTimes(5);
    expect(fetch.mock.calls[0][0]).toContain("/public/orders/ORD-2026-0001/photos");
    expect(fetch.mock.calls[0][1].body.get("phone")).toBe("9812345670");
  });
});
