// A shopper's account: sign in with an emailed code or with Google (no password). The server's sign-in lasts a week; it is kept
// in this browser until then or until Sign out.

import { ApiError, request, type Product, type PublicOrder } from "./api";
import { API_URL } from "./config";

const KEY = "vriksha-account";
const CHANGED = "vriksha-account-changed";

export type Account = { email: string; name: string | null; phone: string | null; marketing_consent: boolean };

export function accountToken(): string | null {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? "null") as { token: string; until: number } | null;
    return kept && kept.until > Date.now() ? kept.token : null;
  } catch {
    return null;
  }
}

export function forgetAccount() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new Event(CHANGED));
}

/** Runs `onChange` when someone signs in or out (here or in another tab). */
export function watchAccount(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

async function signedIn<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  try {
    return await request<T>(path, {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${accountToken() ?? ""}` },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) forgetAccount();
    throw err;
  }
}

const post = (body: unknown): RequestInit => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" });

export const requestCode = (email: string) => request<{ message: string }>("/account/request-code", post({ email }));

type SignedIn = { access_token: string; expires_in: number };

function keep(got: SignedIn) {
  localStorage.setItem(KEY, JSON.stringify({ token: got.access_token, until: Date.now() + got.expires_in * 1000 }));
  window.dispatchEvent(new Event(CHANGED));
}

/** `name` and `acceptTerms` are needed the first time only, when the code creates the account. */
export async function signIn(email: string, code: string, name?: string, acceptTerms = false) {
  const got = await request<SignedIn>("/account/verify", post({ email, code, name: name || undefined, accept_terms: acceptTerms }));
  keep(got);
}

/** `credential` is what Google's button hands us. `acceptTerms` is needed the first time only. */
export async function signInWithGoogle(credential: string, acceptTerms = false) {
  keep(await request<SignedIn>("/account/google", post({ credential, accept_terms: acceptTerms })));
}

export const getAccount = () => signedIn<Account>("/account/me");
export const saveAccount = (changes: Partial<Account>) => signedIn<Account>("/account/me", "PATCH", changes);
export const getMyOrders = () => signedIn<PublicOrder[]>("/account/orders?limit=50");
export const getMyPicks = (seen: string[]) => signedIn<Product[]>(`/account/recommendations?limit=4&seen=${encodeURIComponent(seen.join(","))}`);

/** Deletes the account's personal details on the server. Orders stay, as the shop's records must. */
export async function deleteAccount() {
  const res = await fetch(`${API_URL}/account/me`, { method: "DELETE", headers: { Authorization: `Bearer ${accountToken() ?? ""}` } });
  if (!res.ok) throw new ApiError("Could not delete the account. Please try again.", res.status);
  forgetAccount();
}
