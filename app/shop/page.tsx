import { T } from "@/components/T";
import type { Metadata } from "next";
import { Suspense } from "react";
import { RecentlyViewedStrip } from "@/components/RecentlyViewedStrip";
import { Shop } from "@/components/Shop";
import { getCatalog, getTexts } from "@/lib/api";
import { say } from "@/lib/words";
import { CATALOGUE_NOTICE } from "@/lib/hours";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Shop",
  description: "Handcrafted wood furniture and carved art. Made to order or ready to ship in our area.",
};

export default async function ShopPage() {
  const products = await getCatalog();
  return (
    <section className="section">
      <div className="wrap stack" style={{ gap: 28 }}>
        <h1><T k={say(await getTexts(), "shop.title", "Shop")} /></h1>
        {products === null ? (
          <div className="alert info">{CATALOGUE_NOTICE}</div>
        ) : (
          // Suspense: Shop reads ?category= from the URL in the browser
          <>
            <Suspense fallback={<p className="muted"><T k="Loading…" /></p>}>
              <Shop products={products} />
            </Suspense>
            <RecentlyViewedStrip products={products} />
          </>
        )}
      </div>
    </section>
  );
}
