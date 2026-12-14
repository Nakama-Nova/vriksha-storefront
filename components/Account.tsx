"use client";

import { T } from "@/components/T";
import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { ApiError, type Product, type PublicOrder } from "@/lib/api";
import { accountToken, deleteAccount, forgetAccount, getAccount, getMyOrders, getMyPicks, requestCode, saveAccount, signIn, watchAccount, type Account as Me } from "@/lib/account";
import { dateText, rupees } from "@/lib/format";
import { seenPieces } from "@/lib/seen";
import { ProductCard } from "./ProductCard";
import { GoogleSignIn } from "./GoogleSignIn";
import { useHydrated } from "./FormErrors";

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
  const [me, setMe] = useState<Me | null>(null);
  const [orders, setOrders] = useState<PublicOrder[] | null>(null);
  const [picks, setPicks] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const load = useCallback(() => {
    Promise.all([getAccount(), getMyOrders()]).then(
      ([account, mine]) => {
        setMe(account);
        setOrders(mine);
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
      setMe(
        await saveAccount({
          name: String(f.get("name") ?? "").trim() || undefined,
          phone: String(f.get("phone") ?? "").trim() || undefined,
          marketing_consent: f.get("news") === "on",
        }),
      );
      setSaved(true);
    } catch (err) {
      setError(messageOf(err));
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

  return (
    <div className="stack" style={{ gap: 32 }}>
      <div className="row between">
        <p><T k="Signed in as" />{" "}<strong>{me.email}</strong>
        </p>
        <button type="button" className="btn outline" onClick={forgetAccount}><T k="Sign out" /></button>
      </div>
      {error && (
        <div className="alert error" role="alert">
          <T k={error} />
        </div>
      )}

      <div className="stack" style={{ gap: 14 }}>
        <h2><T k="My orders" /></h2>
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

      <form className="card stack" style={{ gap: 14, maxWidth: 460 }} onSubmit={save}>
        <h2><T k="My details" /></h2>
        <div className="field">
          <label htmlFor="my-name"><T k="Name" /></label>
          <input id="my-name" name="name" className="input" maxLength={100} defaultValue={me.name ?? ""} autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="my-phone"><T k="Phone" /></label>
          <input id="my-phone" name="phone" className="input" type="tel" defaultValue={me.phone ?? ""} autoComplete="tel" />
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

      <button type="button" className="btn outline" onClick={remove} style={{ alignSelf: "flex-start" }}><T k="Delete my account" /></button>
    </div>
  );
}
