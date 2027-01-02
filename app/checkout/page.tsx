import { T } from "@/components/T";
import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";
import { getPublicPlugins } from "@/lib/api";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const plugins = await getPublicPlugins();
  return (
    <section className="section">
      <div className="wrap stack" style={{ gap: 28 }}>
        <div className="stack" style={{ gap: 6 }}>
          <h1><T k="Checkout" /></h1>
          <p className="crumbs" aria-label="Steps">
            <span><T k="1. Cart" /></span>
            <span aria-hidden="true">›</span>
            <span aria-current="step"><T k="2. Your details" /></span>
            <span aria-hidden="true">›</span>
            <span><T k="3. We call to confirm" /></span>
          </p>
          <p className="muted"><T k="Guest checkout. No account needed, and nothing is charged online." /></p>
        </div>
        <CheckoutForm enablePromoCodes={plugins.enable_promo_codes} />
      </div>
    </section>
  );
}
