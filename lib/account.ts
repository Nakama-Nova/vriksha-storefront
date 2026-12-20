// A shopper's account: sign in with an emailed code or with Google (no password). The server's sign-in lasts a week; it is kept
// in this browser until then or until Sign out.

import { ApiError, request, type Product, type PublicOrder } from "./api";
import { API_URL } from "./config";

const KEY = "vriksha-account";
const CHANGED = "vriksha-account-changed";

export type Account = {
  email: string;
  name: string | null;
  phone: string | null;
  phone_verified_at?: string | null;
  marketing_consent: boolean;
};

export type AddressIn = {
  label?: string | null;
  recipient_name: string;
  phone?: string | null;
  address: string;
  town: string;
  pincode: string;
  is_default?: boolean;
};

export type Address = AddressIn & { id: string };

export type AccountCheckoutInput = {
  items: { slug: string; quantity: number }[];
  pay_option: "advance_upi" | "on_delivery";
  note?: string;
  address_id?: string;
  address?: AddressIn;
  name?: string;
  phone?: string;
};

export type AccountEnquiryInput = {
  what: string;
  description: string;
  wood?: string;
  size?: string;
  budget?: string;
  name?: string;
  phone?: string;
};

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

async function signedInVoid(path: string, method: string, fallbackError: string): Promise<void> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: { Authorization: `Bearer ${accountToken() ?? ""}` },
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Cannot reach the shop server. Please try again shortly.", 0);
  }
  if (res.status === 401) forgetAccount();
  if (!res.ok) {
    let detail = fallbackError;
    try {
      const body = (await res.json()) as { detail?: unknown };
      if (typeof body?.detail === "string") detail = body.detail;
    } catch {}
    throw new ApiError(detail, res.status);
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
export const requestPhoneCode = (phone: string) => signedIn<{ message: string }>("/account/phone/request-code", "POST", { phone });
export const verifyPhoneCode = (phone: string, code: string) => signedIn<Account>("/account/phone/verify", "POST", { phone, code });

export const listAddresses = () => signedIn<Address[]>("/account/addresses");
export const addAddress = (body: AddressIn) => signedIn<Address>("/account/addresses", "POST", body);
export const updateAddress = (id: string, body: AddressIn) => signedIn<Address>(`/account/addresses/${encodeURIComponent(id)}`, "PUT", body);
export const deleteAddress = (id: string) => signedInVoid(`/account/addresses/${encodeURIComponent(id)}`, "DELETE", "Could not delete the address.");

export const placeAccountOrder = (input: AccountCheckoutInput) => signedIn<PublicOrder>("/account/checkout", "POST", input);
export const sendAccountEnquiry = (input: AccountEnquiryInput) => signedIn<PublicOrder>("/account/enquiry", "POST", input);

export const getMyOrders = () => signedIn<PublicOrder[]>("/account/orders?limit=50");
export const linkGuestOrders = () => signedIn<{ linked: number }>("/account/link-guest-orders", "POST", {});
export const getMyPicks = (seen: string[]) => signedIn<Product[]>(`/account/recommendations?limit=4&seen=${encodeURIComponent(seen.join(","))}`);

export async function logoutAll() {
  await signedInVoid("/account/logout-all", "POST", "Could not sign out everywhere. Please try again.");
  forgetAccount();
}

/** Deletes the account's personal details on the server. Orders stay, as the shop's records must. */
export async function deleteAccount() {
  await signedInVoid("/account/me", "DELETE", "Could not delete the account. Please try again.");
  forgetAccount();
}
