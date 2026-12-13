import { T } from "@/components/T";
import Link from "next/link";
import type { ReactNode } from "react";
import { POLICY_LINKS } from "@/lib/legal";
import { getSite } from "@/lib/settings";

/** The frame every policy page shares: title, date, the page itself, and links to the others. */
export async function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  const { shop: SHOP, policy: POLICY } = await getSite();
  return (
    <section className="section">
      <div className="wrap legal stack" style={{ gap: 20, maxWidth: 760 }}>
        <div className="stack" style={{ gap: 8 }}>
          <h1><T k={title} /></h1>
          <p className="small muted"><T k="Last updated" /> {POLICY.updated}</p>
          <p className="muted"><T k={intro} /></p>
        </div>
        {children}
        <div className="card warm stack" style={{ gap: 6 }}>
          <strong><T k="Questions about this page?" /></strong>
          <p>
            <T k="Write to" /> <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a>
            {SHOP.phone ? (
              <>
                {" "}
                <T k="or call" /> <a href={`tel:${SHOP.phone.replace(/\s/g, "")}`}>{SHOP.phone}</a>
              </>
            ) : null}
            .
          </p>
          {SHOP.address && <p className="small muted">{SHOP.name}, {SHOP.address}</p>}
        </div>
        <nav aria-label="Policies" className="row small" style={{ gap: 16, flexWrap: "wrap" }}>
          {POLICY_LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              <T k={l.label} />
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
