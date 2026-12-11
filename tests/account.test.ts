// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { accountToken, getMyOrders, signIn } from "@/lib/account";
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

  it("keeps the newest pieces first, once each", () => {
    for (const s of ["a", "b", "a"]) rememberPiece(s);
    expect(seenPieces()).toEqual(["a", "b"]);
  });
});
