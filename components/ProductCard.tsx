import { T } from "@/components/T";
import Link from "next/link";
import type { Product } from "@/lib/api";
import { rupees, sizeSummary } from "@/lib/format";
import { ribbonText } from "@/lib/ribbon";
import { Photo } from "./Photo";
import { ProductActions } from "./ProductActions";
import { QuickAdd } from "./QuickAdd";

/** `priority`: the card is in the first row, in view when the page opens, so its photo loads at once rather than lazily. */
export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const ready = !product.made_to_order && product.in_stock;
  const ribbon = ribbonText(product.ribbon);
  const facts = [product.wood_type, product.category].filter(Boolean).join(" · ");
  const size = sizeSummary(product.dimensions_mm);
  const point = product.highlights?.[0];
  const primaryImg = product.images[0] ?? product.renders[0];
  const secondaryImg = product.images[1] ?? (product.images[0] ? product.renders[0] : product.renders[1]);
  return (
    <article className="product-card">
      <div className="pc-media-wrap">
        <Link href={`/shop/${product.slug}`} className="pc-link">
          <div className={`pc-media${secondaryImg ? " has-alt" : ""}`}>
            {/* The grid fits as many 230px+ columns as there are room for: one column on a phone, up to four on a wide screen. */}
            <Photo
              image={primaryImg}
              name={product.name}
              sizes="(max-width: 740px) 50vw, (max-width: 1000px) 33vw, 280px"
              priority={priority}
            />
            {secondaryImg && (
              <div className="pc-alt" aria-hidden="true">
                <Photo
                  image={secondaryImg}
                  name={product.name}
                  sizes="(max-width: 740px) 50vw, (max-width: 1000px) 33vw, 280px"
                />
              </div>
            )}
            {ribbon && <span className={`ribbon ribbon-${product.ribbon}`}><T k={ribbon} /></span>}
            {product.model_url && <span className="pc-3d" title="3D & AR view available">3D</span>}
            {product.made_to_order ? (
              <span className="chip pc-badge"><T k="Made to order" />{product.lead_time_days ? <> · <T k="about {n} days" v={{ n: product.lead_time_days }} /></> : null}</span>
            ) : ready ? (
              <span className="chip ok pc-badge"><T k="Ready to ship" /></span>
            ) : (
              <span className="chip pc-badge"><T k="Out of stock" /></span>
            )}
          </div>
        </Link>
        <ProductActions product={product} />
      </div>
      <Link href={`/shop/${product.slug}`} className="pc-link">
        <h3>{product.name}</h3>
        <p className="small muted">{["Vriksha Studios", facts].filter(Boolean).join(" · ")}</p>
        {size && <p className="small"><T k="Size" />: {size}</p>}
        {point && <p className="small muted pc-point">{point}</p>}
        <div className="row between pc-foot">
          <span className="price pc-price">{rupees(product.price)}</span>
          <span className="pc-cta" aria-hidden="true">
            <T k="View piece →" />
          </span>
        </div>
        <p className="small muted"><T k="Delivered by our own team" /></p>
      </Link>
      <QuickAdd product={product} />
    </article>
  );
}
