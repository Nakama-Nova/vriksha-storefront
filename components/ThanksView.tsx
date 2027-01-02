"use client";

import { T } from "@/components/T";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { getPaymentInfo, type PaymentInfo, type PublicOrder } from "@/lib/api";
import { UPI_ID, whatsappUrl } from "@/lib/config";
import { rupees } from "@/lib/format";
import { LAST_ORDER_KEY } from "./CheckoutForm";

type Saved = PublicOrder & { name?: string; pay_option?: string };

const noopSubscribe = () => () => {};
function savedOrder(): string | null {
  try {
    return sessionStorage.getItem(LAST_ORDER_KEY);
  } catch {
    return null;
  }
}

export function ThanksView() {
  // undefined on the server / before hydration, then the saved order text (or null)
  const raw = useSyncExternalStore(noopSubscribe, savedOrder, () => undefined);
  const order = useMemo<Saved | null>(() => {
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [raw]);

  // The shop's UPI id comes from the backend; the env value is only a fallback.
  const [pay, setPay] = useState<PaymentInfo | null>(null);
  useEffect(() => {
    getPaymentInfo().then(setPay, () => {});
  }, []);
  const upiId = pay?.upi_id || UPI_ID;
  const cash = pay?.accepts.includes("cash");

  if (raw === undefined) return null;
  const first = order?.name?.split(" ")[0];
  const upfront = order?.pay_option !== "on_delivery";

  return (
    <div className="stack" style={{ alignItems: "center", textAlign: "center", gap: 24, maxWidth: 760, margin: "0 auto" }}>
      <div className="num" style={{ width: 72, height: 72, fontSize: "2rem" }} aria-hidden="true">
        ✓
      </div>
      <h1>{first ? <T k="Thank you, {name}!" v={{ name: first }} /> : <T k="Thank you!" />}</h1>
      {order ? (
        <p className="muted" style={{ fontSize: "1.1rem" }}><T k="We have received your order" />{" "}<strong>{order.order_number}</strong> ({rupees(order.total)}<T k="). We will call or WhatsApp you to confirm the price and delivery date." /></p>
      ) : (
        <p className="muted"><T k="We have received your order and will call or WhatsApp you to confirm." /></p>
      )}
      <p className="small muted"><T k="If you gave an email address, a confirmation should reach it within a few minutes. Please look in your spam folder too." /></p>

      <div className="card stack" style={{ textAlign: "left", width: "100%" }}>
        <h2 style={{ fontSize: "1.8rem" }}><T k="What happens next" /></h2>
        <ol className="steps">
          <li>
            <span className="num">1</span>
            <span>
              <strong><T k="We confirm with you" /></strong>
              <br />
              <span className="muted small"><T k="A quick call or WhatsApp to agree the details and the delivery date." /></span>
            </span>
          </li>
          {upfront && (
            <li>
              <span className="num">2</span>
              <span>
                <strong><T k="You pay the advance" /><T k={cash ? " by cash or UPI" : " by UPI"} /></strong>
                <br />
                <span className="muted small">
                  {upiId ? (
                    <><T k="Pay to" />{" "}<strong>{upiId}</strong>
                      {pay?.payee_name ? ` (${pay.payee_name})` : ""}<T k=", quoting your order number" /><T k={cash ? ", or pay cash at the shop" : ""} /><T k=". We note it against your order." /></>
                  ) : (
                    <T k="We will share the UPI details when we call you." />
                  )}
                </span>
              </span>
            </li>
          )}
          <li>
            <span className="num">{upfront ? 3 : 2}</span>
            <span>
              <strong><T k="We build and deliver" /></strong>
              <br />
              <span className="muted small"><T k="You can follow progress on the Track order page" />{order ? ` (${order.order_number})` : ""}.</span>
            </span>
          </li>
        </ol>
      </div>

      <div className="row" style={{ justifyContent: "center", flexWrap: "wrap", gap: 10 }}>
        {upfront && upiId && order && (
          <a
            href={`upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(pay?.payee_name || "Vriksha Studios")}&tn=${encodeURIComponent(`Order ${order.order_number}`)}&cu=INR`}
            className="btn primary"
          >
            <T k="Pay advance via UPI app" />
          </a>
        )}
        <button type="button" className="btn outline" onClick={() => window.print()}>
          <T k="Print / Save summary" />
        </button>
        {order && whatsappUrl(`Hello, I just placed order ${order.order_number} (${rupees(order.total)}) on Vriksha Studios. Please confirm.`) && (
          <a
            href={whatsappUrl(`Hello, I just placed order ${order.order_number} (${rupees(order.total)}) on Vriksha Studios. Please confirm.`)!}
            target="_blank"
            rel="noopener noreferrer"
            className="btn outline"
          >
            <T k="Send order on WhatsApp" />
          </a>
        )}
        <Link href={order ? `/track?order=${encodeURIComponent(order.order_number)}` : "/track"} className="btn outline"><T k="Track this order" /></Link>
        {order && (
          <Link href={`/passport/${encodeURIComponent(order.order_number)}`} className="btn outline">
            <T k="Living Heritage Passport" />
          </Link>
        )}
        <Link href="/shop" className="btn outline"><T k="Continue shopping" /></Link>
      </div>
    </div>
  );
}
