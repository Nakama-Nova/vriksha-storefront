"use client";

import { T } from "@/components/T";
import { useT } from "@/lib/prefs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { ApiError, checkDelivery, placeOrder, validatePromo, type CheckoutInput, type PromoValidateResult } from "@/lib/api";
import { accountToken, getAccount, listAddresses, placeAccountOrder, watchAccount, type Account, type Address } from "@/lib/account";
import { useCart } from "@/lib/cart";
import { rupees } from "@/lib/format";
import { ErrorSummary, FieldError, fieldA11y, useFieldErrors, useHydrated } from "./FormErrors";
import { check, pickFields, rules } from "@/lib/formErrors";
import { trackEvent } from "@/lib/track";

const ORDER = ["name", "phone", "email", "address", "town", "pincode"];
const LABELS: Record<string, string> = { name: "Your name", phone: "WhatsApp number", email: "Email", address: "Address", town: "Town or area", pincode: "Pincode" };
const RULES = {
  name: [rules.minLength(2, "Enter your name")],
  phone: [rules.mobile()],
  email: [rules.optionalEmail()],
  address: [rules.minLength(5, "Enter your delivery address, like house or flat, street, landmark")],
  town: [rules.minLength(2, "Enter your town or area")],
  pincode: [rules.pincode()],
};
const SAVED_ADDR_RULES = {
  name: RULES.name,
  phone: RULES.phone,
  email: RULES.email,
};

export const LAST_ORDER_KEY = "vriksha-last-order";

export function CheckoutForm({ enablePromoCodes = true }: { enablePromoCodes?: boolean }) {
  const t = useT();
  const { items, ready, total, clear } = useCart();
  const router = useRouter();
  const [pay, setPay] = useState<CheckoutInput["pay_option"]>("advance_upi");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { errors, setErrors, onInput, show } = useFieldErrors(ORDER);
  const hydrated = useHydrated();
  const token = useSyncExternalStore(watchAccount, accountToken, () => null);
  const [account, setAccount] = useState<Account | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddr, setSelectedAddr] = useState<string>("new");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [promoBusy, setPromoBusy] = useState(false);
  const [promo, setPromo] = useState<PromoValidateResult | null>(null);
  const pinSeq = useRef(0); // so a slow older pincode answer cannot overwrite a newer one
  // Does the shop deliver to the pincode typed so far? Checked as soon as 6 digits are in, so a "no" is not found out at the end.
  const [area, setArea] = useState<"idle" | "yes" | "no">("idle");

  useEffect(() => {
    if (!token) return;
    let active = true;
    Promise.all([getAccount(), listAddresses().catch(() => [] as Address[])]).then(
      ([me, addrs]) => {
        if (!active) return;
        setAccount(me);
        setAddresses(addrs);
        const def = addrs.find((a) => a.is_default) ?? addrs[0];
        if (def) {
          setSelectedAddr(def.id);
          setName((prev) => prev || def.recipient_name || me.name || "");
          setPhone((prev) => prev || def.phone || me.phone || "");
        } else {
          setName((prev) => prev || me.name || "");
          setPhone((prev) => prev || me.phone || "");
        }
        if (me.email) setEmail((prev) => prev || me.email);
      },
      () => {},
    );
    return () => {
      active = false;
    };
  }, [token]);

  const activeAccount = token ? account : null;
  const activeAddresses = token ? addresses : [];
  const activeSelectedAddr = token ? selectedAddr : "new";

  const hasItems = items.length > 0;
  useEffect(() => {
    if (ready && hasItems) trackEvent("checkout_open");
  }, [ready, hasItems]);

  async function onPincode(value: string) {
    const mine = ++pinSeq.current;
    if (!/^\d{6}$/.test(value)) return setArea("idle");
    try {
      const r = await checkDelivery(value);
      if (mine === pinSeq.current) setArea(r.serviceable ? "yes" : "no");
    } catch {
      if (mine === pinSeq.current) setArea("idle"); // could not check: say nothing, the shop confirms the address by phone anyway
    }
  }

  function pickSavedAddress(id: string) {
    setSelectedAddr(id);
    if (id !== "new") {
      const found = activeAddresses.find((a) => a.id === id);
      if (found) {
        setName(found.recipient_name || activeAccount?.name || "");
        setPhone(found.phone || activeAccount?.phone || "");
      }
    }
  }

  if (!ready) return <p className="muted">{t("Loading…")}</p>;
  if (!items.length) {
    return (
      <div className="card warm stack" style={{ alignItems: "flex-start" }}>
        <p>{t("Your cart is empty, so there is nothing to check out.")}</p>
        <Link href="/shop" className="btn primary">
          {t("Browse the shop")}
        </Link>
      </div>
    );
  }

  const hasBespoke = items.some((i) => i.madeToOrder);
  const makingDays = Math.max(0, ...items.filter((i) => i.madeToOrder).map((i) => i.leadTimeDays ?? 0));
  // Pay on delivery is only for pieces that are already built
  const payOption = hasBespoke ? "advance_upi" : pay;
  const usingSaved = Boolean(token && activeSelectedAddr !== "new");

  async function applyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromo(null);
      return;
    }
    setPromoBusy(true);
    try {
      const res = await validatePromo(code, total);
      setPromo(res);
    } catch {
      setPromo({ valid: false, discount_amount: 0, message: t("Could not check promo code right now.") });
    } finally {
      setPromoBusy(false);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const found = check(f, usingSaved ? SAVED_ADDR_RULES : RULES);
    if (Object.keys(found).length) return show(found);
    setErrors({});
    const text = (k: string) => String(f.get(k) ?? "").trim();
    const promoNote =
      promo?.valid && promo.code
        ? `[Promo: ${promo.code} (-₹${promo.discount_amount.toFixed(0)})]`
        : "";
    const combinedNote = [text("note"), promoNote].filter(Boolean).join(" ") || undefined;
    const cartLines = items.map((i) => ({ slug: i.slug, quantity: i.quantity }));
    setBusy(true);
    try {
      const order = accountToken()
        ? await placeAccountOrder({
            items: cartLines,
            pay_option: payOption,
            note: combinedNote,
            name: text("name"),
            phone: text("phone"),
            ...(usingSaved
              ? { address_id: activeSelectedAddr }
              : {
                  address: {
                    recipient_name: text("name"),
                    phone: text("phone"),
                    address: text("address"),
                    town: text("town"),
                    pincode: text("pincode"),
                  },
                }),
          })
        : await placeOrder({
            name: text("name"),
            phone: text("phone"),
            email: text("email") || undefined,
            address: text("address"),
            town: text("town"),
            pincode: text("pincode"),
            note: combinedNote,
            pay_option: payOption,
            items: cartLines,
          });
      sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ ...order, name: text("name"), pay_option: payOption }));
      trackEvent("order_placed");
      clear();
      router.push("/thanks");
    } catch (err) {
      const fromServer = err instanceof ApiError ? pickFields(err.fields, {}) : {};
      const mine = Object.fromEntries(Object.entries(fromServer).filter(([k]) => ORDER.includes(k)));
      if (Object.keys(mine).length) show(mine);
      else setError(err instanceof ApiError ? err.message : t("Something went wrong. Please try again."));
      setBusy(false);
    }
  }

  return (
    <form className="two-col" onSubmit={onSubmit} onInput={onInput} noValidate>
      <div className="stack" style={{ gap: 24 }}>
        <ErrorSummary errors={errors} labels={LABELS} order={ORDER} />
        <div className="alert info row between">
          {activeAccount ? (
            <span className="small">
              <T k="Signed in as" /> <strong>{activeAccount.email}</strong>
            </span>
          ) : (
            <span className="small">
              <T k="Have an account?" />{" "}
              <Link href="/account"><T k="Sign in for saved addresses" /></Link>
            </span>
          )}
        </div>
        <section className="card stack">
          <h2 style={{ fontSize: "1.6rem" }}>{t("Contact")}</h2>
          <div className="grid2">
            <div className="field">
              <label htmlFor="name">{t("Your name")}</label>
              <input id="name" name="name" className="input" required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} {...fieldA11y("name", errors)} />
              <FieldError name="name" errors={errors} />
            </div>
            <div className="field">
              <label htmlFor="phone">{t("WhatsApp number")}</label>
              <input id="phone" name="phone" className="input" type="tel" inputMode="tel" required autoComplete="tel" placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} {...fieldA11y("phone", errors, "phone-note")} />
              <FieldError name="phone" errors={errors} />
              <p id="phone-note" className="small muted">
                {t("We call or WhatsApp this number to confirm.")}
              </p>
            </div>
          </div>
          {!activeAccount && (
            <div className="field">
              <label htmlFor="email">{t("Email (optional)")}</label>
              <input id="email" name="email" className="input" type="email" autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} {...fieldA11y("email", errors, "email-note")} />
              <FieldError name="email" errors={errors} />
              <p id="email-note" className="small muted"><T k="If you add one, we email you when we receive your order, when it is confirmed and when we receive a payment. No other emails; see our" />{" "}<Link href="/privacy"><T k="privacy policy" /></Link>.
              </p>
            </div>
          )}
        </section>

        <section className="card stack">
          <div className="row between">
            <h2 style={{ fontSize: "1.6rem" }}>{t("Delivery address")}</h2>
            {activeAccount && (
              <Link href="/account" className="small"><T k="Manage addresses" /></Link>
            )}
          </div>
          {activeAccount && activeAddresses.length > 0 && (
            <div className="stack" style={{ gap: 10 }} role="radiogroup" aria-label={t("Saved addresses")}>
              {activeAddresses.map((a) => (
                <label key={a.id} className={`option${activeSelectedAddr === a.id ? " on" : ""}`}>
                  <input
                    type="radio"
                    name="saved_address"
                    checked={activeSelectedAddr === a.id}
                    onChange={() => pickSavedAddress(a.id)}
                  />
                  <span className="stack" style={{ gap: 2 }}>
                    <span className="row" style={{ gap: 8 }}>
                      <strong>{a.label || a.recipient_name}</strong>
                      {a.is_default && <span className="chip"><T k="Default" /></span>}
                    </span>
                    <span className="small muted">
                      {a.address}, {a.town} – {a.pincode}
                    </span>
                  </span>
                </label>
              ))}
              <label className={`option${activeSelectedAddr === "new" ? " on" : ""}`}>
                <input
                  type="radio"
                  name="saved_address"
                  checked={activeSelectedAddr === "new"}
                  onChange={() => pickSavedAddress("new")}
                />
                <strong><T k="Deliver to a different address" /></strong>
              </label>
            </div>
          )}
          {!usingSaved && (
            <>
              <div className="field">
                <label htmlFor="address">{t("Address")}</label>
                <input id="address" name="address" className="input" required minLength={5} maxLength={300} autoComplete="street-address" placeholder={t("House or flat, street, landmark")} {...fieldA11y("address", errors)} />
                <FieldError name="address" errors={errors} />
              </div>
              <div className="grid2">
                <div className="field">
                  <label htmlFor="town">{t("Town or area")}</label>
                  <input id="town" name="town" className="input" required minLength={2} maxLength={100} autoComplete="address-level2" {...fieldA11y("town", errors)} />
                  <FieldError name="town" errors={errors} />
                </div>
                <div className="field">
                  <label htmlFor="pincode">{t("Pincode")}</label>
                  <input
                    id="pincode"
                    name="pincode"
                    className="input"
                    required
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    autoComplete="postal-code"
                    placeholder={t("6-digit pincode")}
                    onChange={(e) => onPincode(e.target.value.trim())}
                    {...fieldA11y("pincode", errors, "pincode-hint")}
                  />
                  <FieldError name="pincode" errors={errors} />
                  <p id="pincode-hint" className={`field-hint ${area === "yes" ? "ok" : area === "no" ? "bad" : ""}`} aria-live="polite">
                    {area === "yes" && `✓ ${t("We deliver to your area")}`}
                    {area === "no" && t("We do not deliver here yet. You can still place the order and we will call to see what is possible.")}
                  </p>
                </div>
              </div>
            </>
          )}
          <div className="field">
            <label htmlFor="note">{t("Note for the delivery team (optional)")}</label>
            <textarea id="note" name="note" className="textarea" maxLength={500} placeholder={t("Gate code, preferred time, floor")} />
          </div>
        </section>

        <section className="card stack" role="radiogroup" aria-label={t("How would you like to pay?")}>
          <h2 style={{ fontSize: "1.6rem" }}>{t("How would you like to pay?")}</h2>
          <label className={`option${payOption === "advance_upi" ? " on" : ""}`}>
            <input type="radio" name="pay" checked={payOption === "advance_upi"} onChange={() => setPay("advance_upi")} />
            <span className="stack" style={{ gap: 4 }}>
              <strong>{t("Pay an advance by UPI after we confirm")}</strong>
              <span className="muted small">{t("We call you, agree the advance, and share the UPI details. Required for made-to-order pieces.")}</span>
            </span>
          </label>
          <label className={`option${payOption === "on_delivery" ? " on" : ""}${hasBespoke ? " disabled" : ""}`}>
            <input type="radio" name="pay" disabled={hasBespoke} checked={payOption === "on_delivery"} onChange={() => setPay("on_delivery")} />
            <span className="stack" style={{ gap: 4 }}>
              <strong>{t("Pay on delivery")}</strong>
              <span className="muted small">
                {t(hasBespoke ? "Not available: your cart has a made-to-order piece." : "Cash or UPI to our team when the piece arrives. Pieces in stock only.")}
              </span>
            </span>
          </label>
        </section>
      </div>

      <aside className="card warm stack" aria-label={t("Your order")}>
        <h2 style={{ fontSize: "1.7rem" }}>{t("Your order")}</h2>
        {items.map((i) => (
          <div className="sum-row small" key={i.slug}>
            <span className="muted">
              {i.name} × {i.quantity}
            </span>
            <span>{rupees(i.price * i.quantity)}</span>
          </div>
        ))}
        {enablePromoCodes && (
          <div className="stack" style={{ gap: 6 }}>
            <div className="row" style={{ gap: 8 }}>
              <input
                type="text"
                className="input"
                aria-label={t("Promo code")}
                placeholder={t("Promo code")}
                maxLength={24}
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
              />
              <button
                type="button"
                className="btn outline"
                disabled={promoBusy || !promoInput.trim()}
                onClick={applyPromo}
              >
                {t(promoBusy ? "Checking…" : "Apply")}
              </button>
            </div>
            {promo && (
              <span className={`small ${promo.valid ? "ok" : "bad"}`} role="status">
                {promo.message}
              </span>
            )}
          </div>
        )}
        {promo?.valid && promo.discount_amount > 0 && (
          <div className="sum-row small ok">
            <span>{t("Promo discount")} ({promo.code})</span>
            <span>−{rupees(promo.discount_amount)}</span>
          </div>
        )}
        <div className="sum-row total">
          <span>{t("Total")}</span>
          <span>{rupees(Math.max(0, total - (promo?.valid ? promo.discount_amount : 0)))}</span>
        </div>
        <p className="small muted">{t("Any delivery charge is told to you when we call, before you pay.")}</p>
        <div className="stack" style={{ gap: 8 }}>
          <strong className="small">{t("What happens next")}</strong>
          <ol className="next-steps small">
            <li>
              <span className="num">1</span>
              <span>{t("You place the order.")} <strong>{t("Nothing is charged now.")}</strong></span>
            </li>
            <li>
              <span className="num">2</span>
              <span>{t("We call or WhatsApp you to confirm the price and the delivery day.")}{makingDays > 0 ? ` (${t("about {n} days", { n: makingDays })})` : ""}</span>
            </li>
            <li>
              <span className="num">3</span>
              <span>{t(payOption === "advance_upi" ? "You pay the advance by UPI and we start work." : "You pay cash or UPI when it arrives.")}</span>
            </li>
          </ol>
        </div>
        {error && (
          <div className="alert error" role="alert">
            <T k={error} />
          </div>
        )}
        <button type="submit" className="btn primary block" disabled={busy || !hydrated}>
          {t(busy ? "Placing order…" : "Place order (nothing to pay now)")}
        </button>
        <p className="small muted"><T k="By placing the order you agree that we will contact you to confirm the price and delivery date before any payment. We use your details only for your order; see our" />{" "}<Link href="/privacy"><T k="privacy policy" /></Link>, <Link href="/terms"><T k="terms of sale" /></Link>{" "}<T k="and" />{" "}<Link href="/refunds"><T k="cancellations and refunds" /></Link>.
        </p>
      </aside>
    </form>
  );
}
