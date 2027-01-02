"use client";

import { T } from "@/components/T";
import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { ApiError, checkDelivery, type Product, type PublicOrder } from "@/lib/api";
import {
  accountToken,
  addAddress,
  deleteAccount,
  deleteAddress,
  forgetAccount,
  getAccount,
  getMyOrders,
  getMyPicks,
  linkGuestOrders,
  listAddresses,
  logoutAll,
  requestCode,
  requestPhoneCode,
  saveAccount,
  signIn,
  updateAddress,
  verifyPhoneCode,
  watchAccount,
  type Account as Me,
  type Address,
  type AddressIn,
} from "@/lib/account";
import { dateText, rupees } from "@/lib/format";
import { seenPieces } from "@/lib/seen";
import { ProductCard } from "./ProductCard";
import { GoogleSignIn } from "./GoogleSignIn";
import { useHydrated } from "./FormErrors";
import { openWishlistDrawer } from "./WishlistDrawer";
import { useWishlist } from "@/lib/wishlist";

const STATUS: Record<string, string> = {
  draft: "Received",
  confirmed: "Confirmed",
  in_production: "In production",
  ready: "Ready",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const messageOf = (err: unknown) => (err instanceof ApiError ? err.message : "Something went wrong. Please try again.");

export function Account() {
  const hydrated = useHydrated();
  const token = useSyncExternalStore(watchAccount, accountToken, () => null);
  if (!hydrated) return <p className="muted"><T k="Loading…" /></p>;
  return token ? <MyAccount /> : <SignIn />;
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [first, setFirst] = useState(false); // the server asked for a name: a new account
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (err) {
      const text = messageOf(err);
      if (/name|terms/i.test(text)) setFirst(true);
      setError(text);
    } finally {
      setBusy(false);
    }
  }

  function send(e: FormEvent) {
    e.preventDefault();
    run(async () => {
      await requestCode(email.trim());
      setSent(true);
    });
  }

  function enter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run(() => signIn(email.trim(), String(f.get("code") ?? "").trim(), String(f.get("name") ?? "").trim(), f.get("terms") === "on"));
  }

  return (
    <div className="card stack" style={{ gap: 18, maxWidth: 460 }}>
      {!sent && <GoogleSignIn />}
      {!sent ? (
        <form className="stack" style={{ gap: 14 }} onSubmit={send}>
          <p><T k="Enter your email and we will send you a 6-digit code. There is no password to remember." /></p>
          <div className="field">
            <label htmlFor="email"><T k="Email" /></label>
            <input id="email" className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <button type="submit" className="btn primary" disabled={busy}>
            <T k={busy ? "Sending…" : "Email me a code"} />
          </button>
        </form>
      ) : (
        <form className="stack" style={{ gap: 14 }} onSubmit={enter}>
          <p><T k="We sent a code to" />{" "}<strong>{email}</strong><T k=". It works for a few minutes." /></p>
          <div className="field">
            <label htmlFor="code"><T k="6-digit code" /></label>
            <input id="code" name="code" className="input" inputMode="numeric" pattern="\d{6}" maxLength={6} required autoComplete="one-time-code" autoFocus />
          </div>
          {first && (
            <>
              <div className="field">
                <label htmlFor="name"><T k="Your name" /></label>
                <input id="name" name="name" className="input" required maxLength={100} autoComplete="name" />
              </div>
              <label className="row" style={{ gap: 8 }}>
                <input type="checkbox" name="terms" required />
                <span><T k="I accept the" />{" "}<Link href="/terms"><T k="terms" /></Link>{" "}<T k="and" />{" "}<Link href="/privacy"><T k="privacy policy" /></Link>
                </span>
              </label>
            </>
          )}
          <button type="submit" className="btn primary" disabled={busy}>
            <T k={busy ? "Checking…" : "Sign in"} />
          </button>
          <button type="button" className="btn outline" onClick={() => setSent(false)}><T k="Use a different email" /></button>
        </form>
      )}
      {error && (
        <div className="alert error" role="alert">
          <T k={error} />
        </div>
      )}
    </div>
  );
}

function MyAccount() {
  const wish = useWishlist();
  const [me, setMe] = useState<Me | null>(null);
  const [orders, setOrders] = useState<PublicOrder[] | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [picks, setPicks] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  // SMS phone verification
  const [phoneInput, setPhoneInput] = useState("");
  const [phoneCodeSent, setPhoneCodeSent] = useState(false);
  const [phoneCode, setPhoneCode] = useState("");
  const [phoneBusy, setPhoneBusy] = useState(false);
  const [phoneMsg, setPhoneMsg] = useState("");
  const [linkingOrders, setLinkingOrders] = useState(false);

  const load = useCallback(() => {
    Promise.all([getAccount(), getMyOrders(), listAddresses().catch(() => [] as Address[])]).then(
      ([account, mine, addrs]) => {
        setMe(account);
        setPhoneInput(account.phone ?? "");
        setOrders(mine);
        setAddresses(addrs);
      },
      (err) => setError(messageOf(err)),
    );
    getMyPicks(seenPieces()).then(setPicks, () => {});
  }, []);
  useEffect(load, [load]);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaved(false);
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      const updated = await saveAccount({
        name: String(f.get("name") ?? "").trim() || undefined,
        phone: phoneInput.trim() || undefined,
        marketing_consent: f.get("news") === "on",
      });
      setMe(updated);
      setPhoneInput(updated.phone ?? "");
      setSaved(true);
    } catch (err) {
      setError(messageOf(err));
    }
  }

  async function sendPhoneOtp() {
    if (!phoneInput.trim()) return;
    setPhoneBusy(true);
    setError("");
    setPhoneMsg("");
    try {
      const res = await requestPhoneCode(phoneInput.trim());
      setPhoneCodeSent(true);
      setPhoneMsg(res.message || "A code is on its way by SMS.");
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setPhoneBusy(false);
    }
  }

  async function confirmPhoneOtp(e: FormEvent) {
    e.preventDefault();
    if (!phoneInput.trim() || !phoneCode.trim()) return;
    setPhoneBusy(true);
    setError("");
    try {
      const updated = await verifyPhoneCode(phoneInput.trim(), phoneCode.trim());
      setMe(updated);
      setPhoneInput(updated.phone ?? "");
      setPhoneCodeSent(false);
      setPhoneCode("");
      setPhoneMsg("Phone number verified.");
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setPhoneBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm("Delete your account and the details in it? This cannot be undone.")) return;
    try {
      await deleteAccount();
    } catch (err) {
      setError(messageOf(err));
    }
  }

  async function signOutEverywhere() {
    try {
      await logoutAll();
    } catch (err) {
      setError(messageOf(err));
    }
  }

  if (!me || !orders) {
    return error ? (
      <div className="stack" style={{ gap: 12 }}>
        <div className="alert error" role="alert">
          <T k={error} />
        </div>
        <button
          type="button"
          className="btn outline"
          style={{ alignSelf: "flex-start" }}
          onClick={() => {
            setError("");
            load();
          }}
        ><T k="Try again" /></button>
      </div>
    ) : (
      <p className="muted"><T k="Loading…" /></p>
    );
  }

  const phoneMatchesVerified = Boolean(me.phone_verified_at && me.phone && phoneInput.trim() === me.phone);

  return (
    <div className="stack" style={{ gap: 32 }}>
      <div className="row between">
        <p><T k="Signed in as" />{" "}<strong>{me.email}</strong>
        </p>
        <div className="row" style={{ gap: 8 }}>
          <button type="button" className="btn outline" onClick={openWishlistDrawer}>
            <T k="Saved pieces" />{wish.count > 0 ? ` (${wish.count})` : ""}
          </button>
          <button type="button" className="btn outline" onClick={forgetAccount}><T k="Sign out" /></button>
        </div>
      </div>
      {error && (
        <div className="alert error" role="alert">
          <T k={error} />
        </div>
      )}

      <div className="stack" style={{ gap: 14 }}>
        <div className="row between">
          <h2><T k="My orders" /></h2>
          {me.phone_verified_at && (
            <button
              type="button"
              className="btn outline"
              disabled={linkingOrders}
              onClick={async () => {
                setError("");
                setLinkingOrders(true);
                try {
                  await linkGuestOrders();
                  setOrders(await getMyOrders());
                } catch (err) {
                  setError(err instanceof ApiError ? err.message : "Could not link phone orders.");
                } finally {
                  setLinkingOrders(false);
                }
              }}
            >
              <T k="Link phone orders" />
            </button>
          )}
        </div>
        {orders.length === 0 && (
          <p className="muted"><T k="No orders yet. Orders you place with this email show up here." />{" "}<Link href="/shop"><T k="Browse the collection" /></Link>.
          </p>
        )}
        {orders.map((o) => (
          <div className="card stack" key={o.order_number} style={{ gap: 8 }}>
            <div className="row between">
              <strong>{o.order_number}</strong>
              <span className="chip"><T k={STATUS[o.status] ?? o.status} /></span>
            </div>
            <p className="small muted"><T k="Placed on" />{" "}{dateText(o.placed_on)}
              {o.expected_delivery ? ` · Expected delivery ${dateText(o.expected_delivery)}` : ""}
            </p>
            <p>{o.items.map((l) => `${l.name} × ${l.quantity}`).join(", ")}</p>
            {Number(o.total) > 0 && (
              <p className="small"><T k="Total" />{" "}{rupees(o.total)}{" "}<T k="· Balance due" />{" "}{rupees(o.balance_due)}
              </p>
            )}
            <Link href={`/track?order=${encodeURIComponent(o.order_number)}`}><T k="Track or pay" /></Link>
          </div>
        ))}
      </div>

      <SavedAddresses
        addresses={addresses}
        onChanged={setAddresses}
        onError={setError}
        defaultName={me.name ?? ""}
        defaultPhone={me.phone ?? ""}
      />

      {picks.length > 0 && (
        <div className="related stack" style={{ gap: 20 }}>
          <h2><T k="Picked for you" /></h2>
          <div className="grid-products">
            {picks.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      )}

      <div className="card stack" style={{ gap: 16, maxWidth: 480 }}>
        <form className="stack" style={{ gap: 14 }} onSubmit={save}>
          <h2><T k="My details" /></h2>
          <div className="field">
            <label htmlFor="my-name"><T k="Name" /></label>
            <input id="my-name" name="name" className="input" maxLength={100} defaultValue={me.name ?? ""} autoComplete="name" />
          </div>
          <div className="field">
            <div className="row between">
              <label htmlFor="my-phone"><T k="Phone" /></label>
              {phoneMatchesVerified && <span className="verified-badge">✓ <T k="Verified" /></span>}
            </div>
            <input
              id="my-phone"
              name="phone"
              className="input"
              type="tel"
              value={phoneInput}
              onChange={(e) => {
                setPhoneInput(e.target.value);
                setPhoneCodeSent(false);
                setPhoneMsg("");
              }}
              autoComplete="tel"
            />
          </div>
          <label className="row" style={{ gap: 8 }}>
            <input type="checkbox" name="news" defaultChecked={me.marketing_consent} />
            <span><T k="Tell me about new pieces" /></span>
          </label>
          <button type="submit" className="btn primary"><T k="Save" /></button>
          {saved && (
            <div className="alert ok" role="status"><T k="Saved." /></div>
          )}
        </form>

        {!phoneMatchesVerified && phoneInput.trim().length >= 7 && (
          <div className="stack" style={{ gap: 10, borderTop: "1px solid var(--line)", paddingTop: 14 }}>
            <p className="small muted"><T k="Verify your mobile number by SMS so we know it is yours." /></p>
            {!phoneCodeSent ? (
              <button type="button" className="btn outline" style={{ alignSelf: "flex-start" }} disabled={phoneBusy} onClick={sendPhoneOtp}>
                <T k={phoneBusy ? "Sending…" : "Verify phone by SMS"} />
              </button>
            ) : (
              <form className="row" style={{ alignItems: "flex-end" }} onSubmit={confirmPhoneOtp}>
                <div className="field" style={{ flex: "1 1 160px" }}>
                  <label htmlFor="phone-otp"><T k="6-digit SMS code" /></label>
                  <input
                    id="phone-otp"
                    className="input"
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    required
                    value={phoneCode}
                    onChange={(e) => setPhoneCode(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn primary" disabled={phoneBusy}>
                  <T k={phoneBusy ? "Checking…" : "Confirm"} />
                </button>
              </form>
            )}
            {phoneMsg && <p className="small" style={{ color: "var(--ok)" }}><T k={phoneMsg} /></p>}
          </div>
        )}
      </div>

      <div className="row" style={{ gap: 12 }}>
        <button type="button" className="btn outline" onClick={signOutEverywhere}><T k="Sign out on all devices" /></button>
        <button type="button" className="btn outline" onClick={remove}><T k="Delete my account" /></button>
      </div>
    </div>
  );
}

function SavedAddresses({
  addresses,
  onChanged,
  onError,
  defaultName,
  defaultPhone,
}: {
  addresses: Address[];
  onChanged: (next: Address[]) => void;
  onError: (msg: string) => void;
  defaultName: string;
  defaultPhone: string;
}) {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [busy, setBusy] = useState(false);
  const [area, setArea] = useState<"idle" | "yes" | "no">("idle");

  async function checkPin(pin: string) {
    if (!/^\d{6}$/.test(pin)) return setArea("idle");
    try {
      const r = await checkDelivery(pin);
      setArea(r.serviceable ? "yes" : "no");
    } catch {
      setArea("idle");
    }
  }

  async function submitForm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onError("");
    const f = new FormData(e.currentTarget);
    const body: AddressIn = {
      label: String(f.get("label") ?? "").trim() || null,
      recipient_name: String(f.get("recipient_name") ?? "").trim(),
      phone: String(f.get("phone") ?? "").trim() || null,
      address: String(f.get("address") ?? "").trim(),
      town: String(f.get("town") ?? "").trim(),
      pincode: String(f.get("pincode") ?? "").trim(),
      is_default: f.get("is_default") === "on",
    };
    setBusy(true);
    try {
      if (editing) {
        await updateAddress(editing.id, body);
      } else {
        await addAddress(body);
      }
      onChanged(await listAddresses());
      setAdding(false);
      setEditing(null);
      setArea("idle");
    } catch (err) {
      onError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }

  async function makeDefault(a: Address) {
    onError("");
    try {
      await updateAddress(a.id, { ...a, is_default: true });
      onChanged(await listAddresses());
    } catch (err) {
      onError(messageOf(err));
    }
  }

  async function removeAddress(id: string) {
    onError("");
    try {
      await deleteAddress(id);
      onChanged(addresses.filter((a) => a.id !== id));
    } catch (err) {
      onError(messageOf(err));
    }
  }

  const showForm = adding || editing !== null;

  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="row between">
        <h2><T k="Saved addresses" /></h2>
        {!showForm && addresses.length < 10 && (
          <button
            type="button"
            className="btn outline"
            onClick={() => {
              setEditing(null);
              setAdding(true);
              setArea("idle");
            }}
          >
            <T k="Add address" />
          </button>
        )}
      </div>

      {!showForm && addresses.length === 0 && (
        <p className="muted"><T k="No saved addresses yet. Save one here for faster checkout." /></p>
      )}

      {!showForm && addresses.length > 0 && (
        <div className="address-grid">
          {addresses.map((a) => (
            <div className="card stack" key={a.id} style={{ gap: 8 }}>
              <div className="row between">
                <strong>{a.label || a.recipient_name}</strong>
                {a.is_default && <span className="chip"><T k="Default" /></span>}
              </div>
              {a.label && <p className="small">{a.recipient_name}</p>}
              <p className="small muted">
                {a.address}, {a.town} – {a.pincode}
              </p>
              {a.phone && <p className="small muted">{a.phone}</p>}
              <div className="row" style={{ gap: 10, marginTop: 4 }}>
                {!a.is_default && (
                  <button type="button" className="link-btn small" onClick={() => makeDefault(a)}>
                    <T k="Set default" />
                  </button>
                )}
                <button
                  type="button"
                  className="link-btn small"
                  onClick={() => {
                    setAdding(false);
                    setEditing(a);
                    setArea("idle");
                  }}
                >
                  <T k="Edit" />
                </button>
                <button type="button" className="link-btn small" onClick={() => removeAddress(a.id)}>
                  <T k="Remove" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <form key={editing?.id ?? "new"} className="card stack" style={{ gap: 14, maxWidth: 540 }} onSubmit={submitForm}>
          <h3><T k={editing ? "Edit address" : "New delivery address"} /></h3>
          <div className="grid2">
            <div className="field">
              <label htmlFor="addr-label"><T k="Label (optional)" /></label>
              <input id="addr-label" name="label" className="input" maxLength={30} placeholder="e.g. Home, Office" defaultValue={editing?.label ?? ""} />
            </div>
            <div className="field">
              <label htmlFor="addr-name"><T k="Recipient name" /></label>
              <input id="addr-name" name="recipient_name" className="input" required minLength={2} maxLength={100} defaultValue={editing?.recipient_name ?? defaultName} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="addr-phone"><T k="Phone (optional)" /></label>
            <input id="addr-phone" name="phone" className="input" type="tel" maxLength={20} defaultValue={editing?.phone ?? defaultPhone} />
          </div>
          <div className="field">
            <label htmlFor="addr-line"><T k="Address" /></label>
            <input id="addr-line" name="address" className="input" required minLength={5} maxLength={300} placeholder="House or flat, street, landmark" defaultValue={editing?.address ?? ""} />
          </div>
          <div className="grid2">
            <div className="field">
              <label htmlFor="addr-town"><T k="Town or area" /></label>
              <input id="addr-town" name="town" className="input" required minLength={2} maxLength={100} defaultValue={editing?.town ?? ""} />
            </div>
            <div className="field">
              <label htmlFor="addr-pin"><T k="Pincode" /></label>
              <input
                id="addr-pin"
                name="pincode"
                className="input"
                required
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                defaultValue={editing?.pincode ?? ""}
                onChange={(e) => checkPin(e.target.value.trim())}
              />
              {area === "yes" && <p className="field-hint ok">✓ <T k="We deliver to your area" /></p>}
              {area === "no" && <p className="field-hint bad"><T k="We do not deliver here yet." /></p>}
            </div>
          </div>
          <label className="row" style={{ gap: 8 }}>
            <input type="checkbox" name="is_default" defaultChecked={editing?.is_default ?? addresses.length === 0} />
            <span><T k="Use as default delivery address" /></span>
          </label>
          <div className="row">
            <button type="submit" className="btn primary" disabled={busy}>
              <T k={busy ? "Saving…" : "Save address"} />
            </button>
            <button
              type="button"
              className="btn outline"
              onClick={() => {
                setAdding(false);
                setEditing(null);
              }}
            >
              <T k="Cancel" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
