// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { accountToken, getMyOrders, signIn, signInWithGoogle } from "@/lib/account";
import { rememberPiece, seenPieces } from "@/lib/seen";

const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

describe("a shopper's sign-in and looked-at pieces", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it("is kept after the code, sent with requests, and dropped when the server says no", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(reply(200, { access_token: "t1", expires_in: 600 }));
    vi.stubGlobal("fetch", fetch);
    await signIn("a@b.in", "123456");
    expect(accountToken()).toBe("t1");

    fetch.mockResolvedValueOnce(reply(401, { detail: "Sign in again" }));
    await expect(getMyOrders()).rejects.toThrow();
    expect(fetch.mock.calls[1][1].headers.Authorization).toBe("Bearer t1");
    expect(accountToken()).toBeNull();
  });

  it("is kept after Google too, and not when the terms are still to be accepted", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(reply(422, { detail: "accept the terms" }));
    vi.stubGlobal("fetch", fetch);
    await expect(signInWithGoogle("from-google")).rejects.toMatchObject({ status: 422 });
    expect(accountToken()).toBeNull();

    fetch.mockResolvedValueOnce(reply(200, { access_token: "g1", expires_in: 600 }));
    await signInWithGoogle("from-google", true);
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ credential: "from-google", accept_terms: true });
    expect(accountToken()).toBe("g1");
  });

  it("keeps the newest pieces first, once each", () => {
    for (const s of ["a", "b", "a"]) rememberPiece(s);
    expect(seenPieces()).toEqual(["a", "b"]);
  });

  it("supports saved addresses, phone verification, account checkout, and logoutAll", async () => {
    const { addAddress, deleteAddress, logoutAll, placeAccountOrder, verifyPhoneCode } = await import("@/lib/account");
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(reply(200, { access_token: "t2", expires_in: 600 }))
      .mockResolvedValueOnce(reply(201, { id: "addr-1", recipient_name: "Asha", address: "12 MG Rd", town: "Tirupati", pincode: "517501", is_default: true }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(reply(200, { email: "a@b.in", name: "Asha", phone: "9876543210", phone_verified_at: "2026-12-20T00:00:00Z", marketing_consent: false }))
      .mockResolvedValueOnce(reply(201, { order_number: "ORD-2026-0099", status: "draft", order_type: "standard", placed_on: "2026-12-20", expected_delivery: null, total: "1000", advance_paid: "0", balance_due: "1000", upi_link: null, items: [] }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetch);

    await signIn("a@b.in", "123456");
    const saved = await addAddress({ recipient_name: "Asha", address: "12 MG Rd", town: "Tirupati", pincode: "517501", is_default: true });
    expect(saved.id).toBe("addr-1");

    await deleteAddress("addr-1");
    expect(fetch.mock.calls[2][1].method).toBe("DELETE");

    const verified = await verifyPhoneCode("9876543210", "654321");
    expect(verified.phone_verified_at).toBeTruthy();

    const order = await placeAccountOrder({ items: [{ slug: "chair", quantity: 1 }], pay_option: "advance_upi", address_id: "addr-1" });
    expect(order.order_number).toBe("ORD-2026-0099");

    await logoutAll();
    expect(accountToken()).toBeNull();
  });
});
