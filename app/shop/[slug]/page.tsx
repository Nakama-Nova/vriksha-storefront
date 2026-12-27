import { T } from "@/components/T";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { AdvanceDeliveryCalculator } from "@/components/AdvanceDeliveryCalculator";
import { DeliveryCheck } from "@/components/DeliveryCheck";
import { Customise } from "@/components/Customise";
import { ProductCard } from "@/components/ProductCard";
import { ProductQA } from "@/components/ProductQA";
import { ProductDescription } from "@/components/ProductDescription";
import { ProductGallery } from "@/components/ProductGallery";
import { RoomARViewer } from "@/components/RoomARViewer";
import { StickyProductBar } from "@/components/StickyProductBar";
import { TrustPoints } from "@/components/TrustPoints";
import { WoodVisualizer } from "@/components/WoodVisualizer";
import { getCatalog, getProduct, mediaUrl, shareImageUrl, getRecommendedFor } from "@/lib/api";
import { SITE_URL, whatsappUrl } from "@/lib/config";
import { describe } from "@/lib/describe";
import { rupees, sizeRows, sizeSummary } from "@/lib/format";
import { getSite } from "@/lib/settings";
import { CARE, finishOptions, highlights, overview } from "@/lib/productInfo";
import { ribbonText } from "@/lib/ribbon";
import { relatedTo } from "@/lib/shop";
import { Seen } from "@/components/Seen";

export const revalidate = 60;

/** One or two sentences for search results and link previews: the description's introduction, trimmed. */
function summary(p: { name: string; short_desc: string | null }): string {
  const text = describe(p.short_desc, p.name).intro;
  if (!text) return `${p.name}, handcrafted in solid wood by Vriksha Studios.`;
  return text.length > 160 ? `${text.slice(0, 157).replace(/\s+\S*$/, "")}…` : text;
}

export async function generateMetadata(props: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = await getProduct(slug);
  if (!p) return { title: "Piece not found" };
  return {
    title: p.name,
    description: summary(p),
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: { title: p.name, description: summary(p), type: "website", url: `/shop/${p.slug}`, images: p.images[0] ?? p.renders[0] ? [shareImageUrl((p.images[0] ?? p.renders[0]).url)] : undefined },
  };
}

export default async function ProductPage(props: PageProps<"/shop/[slug]">) {
  const { slug } = await props.params;
  const [p, catalog, picked, { policy, whatsapp }] = await Promise.all([getProduct(slug), getCatalog(), getRecommendedFor(slug), getSite()]);
  if (!p) notFound();
  // an older server has no suggestions of its own: fall back to the pieces that look alike
  const related = picked?.length ? picked : catalog ? relatedTo(p, catalog) : [];

  const desc = describe(p.short_desc, p.name);
  const ready = !p.made_to_order && p.in_stock;
  const sizeLine = sizeSummary(p.dimensions_mm);
  const sculpture = p.item_type === "sculpture";
  const details: [string, string][] = [
    ["Brand", "Vriksha Studios"],
    ["Type", sculpture ? "Sculpture" : "Furniture"],
    ...(p.category ? [["Category", p.category] as [string, string]] : []),
    ...(p.wood_type ? [["Wood", p.wood_type] as [string, string]] : []),
    ...(p.specs ?? []).map((x) => [x.label, x.value] as [string, string]),
  ];
  const measures = sizeRows(p.dimensions_mm).map((r) => [r.label, r.value] as [string, string]);
  const care = p.care_instructions?.split("\n").map((l) => l.trim()).filter(Boolean);
  const availability = p.made_to_order ? "Made to order" : p.in_stock ? "In stock, ready to ship" : "Out of stock";
  const ask = whatsappUrl(`Hello, I would like to know more about "${p.name}" (${SITE_URL}/shop/${p.slug}).`, whatsapp);

  // Structured data so Google can show price and availability
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: summary(p),
    brand: { "@type": "Brand", name: "Vriksha Studios" },
    ...(p.dimensions_mm?.l ? { depth: { "@type": "QuantitativeValue", value: p.dimensions_mm.l, unitCode: "MMT" } } : {}),
    ...(p.dimensions_mm?.w ? { width: { "@type": "QuantitativeValue", value: p.dimensions_mm.w, unitCode: "MMT" } } : {}),
    ...(p.dimensions_mm?.h ? { height: { "@type": "QuantitativeValue", value: p.dimensions_mm.h, unitCode: "MMT" } } : {}),
    url: `${SITE_URL}/shop/${p.slug}`,
    image: [...p.images, ...p.renders].map((i) => mediaUrl(i.url)),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: p.price,
      availability: p.made_to_order || p.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/shop` },
      { "@type": "ListItem", position: 3, name: p.name, item: `${SITE_URL}/shop/${p.slug}` },
    ],
  };

  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, crumbs]).replace(/</g, "\\u003c") }} />
      <div className="wrap stack" style={{ gap: 24 }}>
        <p className="small muted">
          <Link href="/"><T k="Home" /></Link> / <Link href="/shop"><T k="Shop" /></Link>
          {p.category && (
            <>
              {" "}
              / <Link href={`/shop?category=${encodeURIComponent(p.category)}`}>{p.category}</Link>
            </>
          )}{" "}
          / {p.name}
        </p>
        <div className="pd">
          <div className="pd-gallery">
            <ProductGallery images={[...p.images, ...p.renders]} modelUrl={p.model_url} name={p.name} />
          </div>

          <div className="pd-head stack" style={{ gap: 10 }}>
            <h1>{p.name}</h1>
            <p className="small">
              <Link href="/about"><T k="By Vriksha Studios: our workshop and family craft" /></Link>
            </p>
            {(ribbonText(p.ribbon) || p.made_to_order || ready) && (
              <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                {ribbonText(p.ribbon) && <span className={`ribbon-chip ribbon-${p.ribbon}`}><T k={ribbonText(p.ribbon)!} /></span>}
                {p.made_to_order && <span className="chip"><T k="Made to order" /></span>}
                {ready && <span className="chip ok"><T k="Ready to ship" /></span>}
                <span className="chip"><T k="Handmade joinery" /></span>
                {/\bcnc\b/i.test([p.name, p.short_desc, ...(p.specs ?? []).map((s) => `${s.label} ${s.value}`)].filter(Boolean).join(" ")) && (
                  <span className="chip"><T k="CNC-carved design" /></span>
                )}
                {p.wood_type && /burma/i.test(p.wood_type) && (
                  <span className="chip ok"><T k="Reclaimed Burma Teak" /></span>
                )}
              </div>
            )}
            <hr className="pd-rule" />
            <p className="price-big">{rupees(p.price)}</p>
            <p className="small muted"><T k="Any delivery charge is told to you before you pay." /></p>
          </div>

          <div className="pd-body stack" style={{ gap: 18 }}>
            <TrustPoints variant="icons" />
            <dl className="overview">
              {overview(p, desc.blocks).map((x) => (
                <div key={x.label}>
                  <dt><T k={x.label} /></dt>
                  <dd><T k={x.value} /></dd>
                </div>
              ))}
            </dl>
            <section className="stack pd-about" aria-labelledby="about" style={{ gap: 10 }}>
              <h2 id="about"><T k="About this piece" /></h2>
              <ul>
                {highlights(p, desc.blocks, policy.reportWithinHours).map((h) => (
                  <li key={h}><T k={h} /></li>
                ))}
              </ul>
              <a className="small" href="#information">
                <T k="See all product information" />
              </a>
            </section>
          </div>

          <div className="pd-buy card stack" style={{ gap: 14 }}>
            <div className="stack" style={{ gap: 2 }}>
              <p className="price-big">{rupees(p.price)}</p>
              <p className="small muted"><T k="Inclusive of all taxes" /></p>
            </div>
            <p className={`pd-stock${p.made_to_order || p.in_stock ? "" : " out"}`}>
              <T k={availability} />
              {p.made_to_order && p.lead_time_days ? <>, <T k="about {n} days" v={{ n: p.lead_time_days }} /></> : null}
            </p>
            {p.ribbon === "few_left" && (
              <p className="small pd-urgency"><T k="Only a few left — order soon." /></p>
            )}
            <RoomARViewer
              name={p.name}
              imageUrl={(p.images[0] ?? p.renders[0]) ? mediaUrl((p.images[0] ?? p.renders[0]).url) : null}
              dimensions={p.dimensions_mm}
            />
            <AdvanceDeliveryCalculator price={p.price} madeToOrder={p.made_to_order} leadTimeDays={p.lead_time_days} />
            <DeliveryCheck />
            <AddToCart product={p} />
            <StickyProductBar
              slug={p.slug}
              name={p.name}
              price={p.price}
              image={(p.images[0] ?? p.renders[0]) ? mediaUrl((p.images[0] ?? p.renders[0]).url) : undefined}
              madeToOrder={p.made_to_order}
              leadTimeDays={p.lead_time_days}
              inStock={p.in_stock}
            />
            <dl className="pd-sold small">
              <dt><T k="Made by" /></dt>
              <dd>Vriksha Studios</dd>
              <dt><T k="Delivery" /></dt>
              <dd><T k={ready ? "Dispatches in 2–3 business days" : "Delivered by our own team"} /></dd>
              <dt><T k="Payment" /></dt>
              <dd><T k={ready ? "UPI, Cards, or Pay on Delivery" : "UPI, Cards, or Net Banking after confirmation"} /></dd>
            </dl>
            <div className="row" style={{ gap: 8 }}>
              {ask ? (
                <a className="btn outline" style={{ flex: 1 }} href={ask} target="_blank" rel="noopener noreferrer">
                  <T k="Ask on WhatsApp" />
                </a>
              ) : (
                <Link className="btn outline" style={{ flex: 1 }} href="/custom">
                  <T k="Ask us a question" />
                </Link>
              )}
              <a
                className="btn outline"
                href={`https://wa.me/?text=${encodeURIComponent(`${p.name} (${rupees(p.price)}) — ${SITE_URL}/shop/${p.slug}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share this piece on WhatsApp"
              >
                <T k="Share" />
              </a>
            </div>
          </div>
        </div>

        <section className="pd-section">
          <WoodVisualizer woodType={p.wood_type} dimensions={p.dimensions_mm} />
        </section>

        {(desc.intro || desc.blocks.length > 0) && (
          <section className="stack pd-section" aria-labelledby="description" style={{ gap: 12 }}>
            <h2 id="description"><T k="Product description" /></h2>
            {desc.intro && <p className="lead-text">{desc.intro}</p>}
            <ProductDescription blocks={desc.blocks} hide={p.dimensions_mm ? /^dimensions/i : undefined} />
          </section>
        )}

        <section className="stack pd-section" aria-labelledby="information" style={{ gap: 12 }}>
          <h2 id="information"><T k="Product information" /></h2>
          <div className="info-grid">
            <details className="info" open>
              <summary><T k="Item details" /></summary>
              <SpecList rows={details} />
            </details>
            {measures.length > 0 && (
              <details className="info" open>
                <summary><T k="Measurements" /></summary>
                <SpecList rows={measures} />
              </details>
            )}
            <details className="info" open>
              <summary><T k="Materials and care" /></summary>
              <ul className="tick">
                {(care?.length ? care : CARE[sculpture ? "sculpture" : "furniture"]).map((t) => (
                  <li key={t}><T k={t} /></li>
                ))}
              </ul>
              <p className="small muted"><T k="Wood is a natural material, so grain and colour differ from piece to piece." /></p>
            </details>
            <details className="info" open>
              <summary><T k={p.warranty ? "Warranty and returns" : "Returns"} /></summary>
              {p.warranty && <p>{p.warranty}</p>}
              <p><T k="Tell us within" />{" "}{policy.reportWithinHours}{" "}<T k="hours of delivery, with photos, if anything is wrong and we will repair it, replace it or refund it. See" />{" "}
                <Link href="/refunds"><T k="cancellations and refunds" /></Link>.
              </p>
            </details>
          </div>
        </section>

        <section className="card warm stack pd-maker" aria-labelledby="maker" style={{ gap: 12 }}>
          <h2 id="maker"><T k="From our workshop" /></h2>
          <p><T k="Our family’s woodworking began in 1978, when Moorpa Subramanyam (Achari) set up the workshop’s carving tradition. Today Vriksha Studios carries it on across three generations of craft: temple replicas, wood carvings, furniture and custom woodwork." /></p>
          <p>
            <Link href="/about"><T k="Read our story" /></Link>
          </p>
        </section>

        <Customise piece={p.name} finishes={finishOptions(desc.blocks)} size={sizeLine} wood={p.wood_type} />

        <section className="stack" aria-labelledby="buying" style={{ gap: 14 }}>
          <h2 id="buying"><T k="Delivery, payment and returns" /></h2>
          <ol className="how">
            <li>
              <span className="num">1</span>
              <strong><T k="Place your order" /></strong>
              <span className="muted small"><T k="Nothing is charged online." /></span>
            </li>
            <li>
              <span className="num">2</span>
              <strong><T k="We call or WhatsApp you" /></strong>
              <span className="muted small"><T k="To confirm the price" /><T k={p.made_to_order ? ", the making time" : ""} />{" "}<T k="and the delivery day." /></span>
            </li>
            <li>
              <span className="num">3</span>
              <strong><T k="You pay by UPI" /></strong>
              <span className="muted small"><T k={ready ? "In advance, or cash or UPI on delivery." : "An advance to begin the work."} /></span>
            </li>
            <li>
              <span className="num">4</span>
              <strong><T k="We deliver and set it up" /></strong>
              <span className="muted small"><T k="With our own team. Tell us within {hours} hours if anything is wrong and we put it right." v={{ hours: policy.reportWithinHours }} /></span>
            </li>
          </ol>
          <p className="small muted"><T k="Details:" />{" "}<Link href="/delivery"><T k="delivery policy" /></Link>, <Link href="/refunds"><T k="cancellations and refunds" /></Link>, <Link href="/terms"><T k="terms of sale" /></Link>.
          </p>
        </section>

        <ProductQA product={p} reportHours={policy.reportWithinHours} />

        <Seen slug={p.slug} />

        {related.length > 0 && (
          <div className="related stack" style={{ gap: 20, marginTop: 24 }}>
            <h2><T k="You may also like" /></h2>
            <div className="grid-products">
              {related.map((r) => (
                <ProductCard key={r.slug} product={r} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function SpecList({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="specs" style={{ margin: 0 }}>
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt><T k={k} /></dt>
          <dd><T k={v} /></dd>
        </div>
      ))}
    </dl>
  );
}
