import { T } from "@/components/T";
import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { PickedForYou } from "@/components/PickedForYou";

export const metadata: Metadata = { title: "Your cart" };

export default function CartPage() {
  return (
    <>
      <section className="section">
        <div className="wrap stack" style={{ gap: 28 }}>
          <h1><T k="Your cart" /></h1>
          <CartView />
        </div>
      </section>
      <PickedForYou />
    </>
  );
}
