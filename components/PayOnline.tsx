"use client";

import { T } from "@/components/T";
import { useEffect, useState, type FormEvent } from "react";
import { ApiError, confirmPayment, startPayment, type PublicOrder } from "@/lib/api";
import { getSite, type Site } from "@/lib/settings";
import { rupees } from "@/lib/format";

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

type Paid = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type Checkout = new (options: Record<string, unknown>) => { open: () => void };

/** Razorpay's own script, fetched only when someone presses Pay. */
function loadCheckout(): Promise<Checkout> {
  const w = window as unknown as { Razorpay?: Checkout };
  if (w.Razorpay) return Promise.resolve(w.Razorpay);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.onload = () => (w.Razorpay ? resolve(w.Razorpay) : reject(new Error("blocked")));
    s.onerror = () => {
      s.remove();
      reject(new Error("blocked"));
    };
    document.body.appendChild(s);
  });
}

export function PayOnline({ order, phone, onPaid }: { order: PublicOrder; phone: string; onPaid: (o: PublicOrder) => void }) {
  const [amount, setAmount] = useState(order.balance_due);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [site, setSite] = useState<Site | null>(null); // the shop's name and smallest payment, as saved
  useEffect(() => {
    getSite().then(setSite);
  }, []);

  const say = (err: unknown, fallback: string) => setError(err instanceof ApiError ? err.message : fallback);

  async function pay(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const Razorpay = await loadCheckout();
      const started = await startPayment(order.order_number, phone, amount);
      new Razorpay({
        key: started.key_id,
        order_id: started.gateway_order_id,
        amount: started.amount_paise,
        currency: "INR",
        name: (site ?? (await getSite())).shop.name,
        description: `Order ${started.order_number}`,
        prefill: { contact: phone },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (paid: Paid) => {
          try {
            onPaid(
              await confirmPayment(order.order_number, {
                phone,
                gateway_order_id: paid.razorpay_order_id,
                payment_id: paid.razorpay_payment_id,
                signature: paid.razorpay_signature,
              }),
            );
          } catch {
            // Razorpay tells the shop's server too, so the money is not lost: do not invite a second payment.
            setError(`Your payment was sent (${paid.razorpay_payment_id}) but we could not show it yet. Please do not pay again; check this page in a few minutes or call us.`);
          }
        },
      }).open();
    } catch (err) {
      say(err, "Could not open the payment window. Please try again.");
      setBusy(false);
    }
  }

  return (
    <form className="stack" style={{ gap: 8 }} onSubmit={pay}>
      <div className="row" style={{ alignItems: "flex-end" }}>
        <div className="field" style={{ flex: "0 1 220px" }}>
          <label htmlFor="pay-amount"><T k="Amount to pay now (₹)" /></label>
          <input id="pay-amount" className="input" type="number" inputMode="decimal" step="0.01" min={Math.min(site?.minOnlinePayment ?? 1, Number(order.balance_due))} max={order.balance_due} required value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <button type="submit" className="btn primary" disabled={busy}>
          {busy ? <T k="Opening…" /> : <T k="Pay {amount} online" v={{ amount: rupees(amount || "0") }} />}
        </button>
      </div>
      <p className="small muted"><T k="Cards, UPI and net banking, through Razorpay. Pay an advance or the whole balance." /></p>
      {error && (
        <div className="alert error" role="alert">
          <T k={error} />
        </div>
      )}
    </form>
  );
}
