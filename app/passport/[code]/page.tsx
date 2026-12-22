import type { Metadata } from "next";
import Link from "next/link";
import { T } from "@/components/T";

export const metadata: Metadata = {
  title: "Living Heritage Wood Passport",
  description: "Authenticity, timber lineage, and care passport for handcrafted Vriksha Studios pieces.",
};

export default async function HeritagePassportPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const cleanCode = decodeURIComponent(code).toUpperCase();

  return (
    <>
      <section className="section warm" style={{ paddingBottom: 36 }}>
        <div className="wrap stack" style={{ maxWidth: 820 }}>
          <span className="eyebrow">Living Heritage Passport</span>
          <h1>Piece #{cleanCode}</h1>
          <p className="lead muted">
            Verified handcrafted woodwork by Vriksha Studios — rooted in our family&apos;s Puthur carving tradition since 1978.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap stack" style={{ maxWidth: 820, gap: 20 }}>
          <div className="card warm stack" style={{ gap: 10 }}>
            <h2 style={{ fontSize: "1.45rem", margin: 0 }}>Craftsmanship &amp; Lineage</h2>
            <p className="small" style={{ margin: 0 }}>
              <strong>Certificate ID:</strong> {cleanCode}
            </p>
            <p className="small" style={{ margin: 0 }}>
              <strong>Workshop:</strong> Vriksha Studios (Three-generation Achari lineage, Est. 1978)
            </p>
            <p className="small" style={{ margin: 0 }}>
              <strong>Material Standard:</strong> Kiln-seasoned solid hardwood, hand-joined and finished with natural oils.
            </p>
          </div>

          <div className="card stack" style={{ gap: 10 }}>
            <h2 style={{ fontSize: "1.35rem", margin: 0 }}>Care &amp; Longevity Schedule</h2>
            <ul className="tick">
              <li>Dust weekly with a soft, dry cotton cloth along the wood grain.</li>
              <li>Keep away from standing water and direct midday window glare.</li>
              <li>Apply natural beeswax or teak oil every 12–18 months to nourish the patina.</li>
            </ul>
          </div>

          <div className="row" style={{ gap: 12, flexWrap: "wrap" }}>
            <Link
              href={`/custom?piece=${encodeURIComponent(`Re-polish / Restoration for ${cleanCode}`)}`}
              className="btn primary"
            >
              <T k="Book workshop re-polish or restoration" />
            </Link>
            <Link href={`/track?order=${encodeURIComponent(cleanCode)}`} className="btn outline">
              <T k="View order progress" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
