import { T } from "@/components/T";
import Link from "next/link";
import type { Product } from "@/lib/api";

/** Answers drawn from the shop's own policy pages (see /faq, /delivery, /terms, /refunds). Change those and these together. */
export function ProductQA({ product: p, reportHours }: { product: Product; reportHours: number }) {
  const items: { q: string; a: React.ReactNode }[] = [
    {
      q: p.made_to_order ? "How long will this take to make?" : "When can I get it?",
      a: p.made_to_order ? (
        <>
          {p.lead_time_days ? <T k="About {n} days, counted from the day we receive your advance and agree the design." v={{ n: p.lead_time_days }} /> : <T k="We tell you the time when we confirm your order." />}{" "}<T k="It is an estimate: wood needs time to season and carving cannot be hurried. We tell you early if the date changes." /></>
      ) : (
        <><T k="It is in stock. We agree a delivery day with you when we confirm your order." /></>
      ),
    },
    {
      q: "Can I change the size, wood or finish?",
      a: (
        <><T k="Yes. Use" />{" "}<Link href={`/custom?piece=${encodeURIComponent(p.name)}`}><T k="Ask for a custom version" /></Link>{" "}<T k="above or send a custom-order enquiry. We agree the design and price with you before work begins." /></>
      ),
    },
    {
      q: "How and when do I pay?",
      a: (
        <><T k="Nothing is charged on this website. After you order we call you to confirm. Then you pay by UPI:" />{" "}<T k={p.made_to_order ? "an advance to begin the work." : "in advance, or on delivery where we offer it."} />{" "}<T k="We confirm every payment to you." /></>
      ),
    },
    {
      q: "Do you deliver to my area?",
      a: (
        <><T k="We deliver with our own team to the pincodes we serve. Check yours in the box near the price. See our" />{" "}<Link href="/delivery"><T k="delivery policy" /></Link>.
        </>
      ),
    },
    {
      q: "What if something is wrong when it arrives?",
      a: (
        <><T k="Tell us within" />{" "}{reportHours}{" "}<T k="hours with photos and we will repair it, replace it or refund it. See" />{" "}<Link href="/refunds"><T k="cancellations and refunds" /></Link>.
        </>
      ),
    },
  ];
  return (
    <section className="stack" aria-labelledby="qa" style={{ gap: 14 }}>
      <h2 id="qa"><T k="Questions and answers" /></h2>
      <div className="stack" style={{ gap: 10 }}>
        {items.map((it) => (
          <details key={it.q} className="card faq">
            <summary>
              <strong><T k={it.q} /></strong>
            </summary>
            <p style={{ marginTop: 10 }}>{typeof it.a === "string" ? <T k={it.a} /> : it.a}</p>
          </details>
        ))}
      </div>
      <p className="small muted"><T k="More in our" />{" "}<Link href="/faq"><T k="questions and answers" /></Link>.
      </p>
    </section>
  );
}
