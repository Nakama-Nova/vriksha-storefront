import { T } from "@/components/T";
import Link from "next/link";
import type { ReactNode } from "react";
import { Prose } from "@/components/Prose";
import { getTexts } from "@/lib/api";
import { POLICY_LINKS } from "@/lib/legal";
import { getSite } from "@/lib/settings";
import type { Texts } from "@/lib/words";

/** The frame every policy page shares: title, date, the page itself, and links to the others. */
type Props = { slot: string; title: string; intro?: string; texts?: Texts; children?: ReactNode };

export async function LegalPage({ slot, title, intro, texts, children }: Props) {
  const [{ shop: SHOP, policy: POLICY }, words] = await Promise.all([getSite(), texts ?? getTexts()]);
  // typed by the owner in the desktop app (Website editor); empty: the standard page below
  const own = words[`policy.${slot}`];
  return (
    <section className="section">
      <div className="wrap legal stack" style={{ gap: 20, maxWidth: 760 }}>
        <div className="stack" style={{ gap: 8 }}>
          <h1><T k={title} /></h1>
          <p className="small muted"><T k="Last updated" /> {POLICY.updated}</p>
          {!own && intro && <p className="muted"><T k={intro} /></p>}
        </div>
        {own ? <Prose text={own} /> : children}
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
