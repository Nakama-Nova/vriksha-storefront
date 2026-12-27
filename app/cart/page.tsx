import { T } from "@/components/T";
import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { PickedForYou } from "@/components/PickedForYou";
import { RecentlyViewedStrip } from "@/components/RecentlyViewedStrip";
import { getCatalog } from "@/lib/api";

export const metadata: Metadata = { title: "Your cart" };

export default async function CartPage() {
  const products = (await getCatalog()) ?? [];
  return (
    <>
      <section className="section">
        <div className="wrap stack" style={{ gap: 28 }}>
          <h1><T k="Your cart" /></h1>
          <CartView />
          <RecentlyViewedStrip products={products} />
        </div>
      </section>
      <PickedForYou />
    </>
  );
}
