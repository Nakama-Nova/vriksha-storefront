import { T } from "@/components/T";
import type { ReactNode } from "react";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { getSite, type Site } from "@/lib/settings";
import { questions, type Texts } from "@/lib/words";

const usual = ({ shop: SHOP, policy: POLICY }: Site): { q: string; a: ReactNode }[] => [
  {
    q: "Where do you deliver?",
    a: (
      <><T k="We deliver ourselves, to the pincodes we serve. Enter your pincode on the cart or a product page to check. Details are in our" />{" "}<Link href="/delivery"><T k="delivery policy" /></Link>.
      </>
    ),
  },
  {
    q: "How long will my piece take?",
    a: (
      <><T k="Pieces in stock are delivered on a day we agree with you. Made-to-order pieces take the lead time shown on the product page; we confirm the date when we confirm your order, and tell you early if it changes. Carving and seasoning wood cannot be hurried." /></>
    ),
  },
  {
    q: "How do I pay?",
    a: (
      <><T k="By UPI to our UPI ID, which we give you when you order. Made-to-order and custom pieces need an advance to begin work; in-stock pieces can be paid on delivery where we offer it. Once an order is confirmed, its tracking page may also let you pay online by card, UPI or net banking through Razorpay; we never see your card details. We confirm every payment to you." /></>
    ),
  },
  {
    q: "Do the prices include GST?",
    a: SHOP.gstRegistered ? (
      <><T k="Yes, the prices you see include GST." /></>
    ) : (
      <><T k="We are not registered for GST at the moment, so no GST is added. The price you are told when you order is the price you pay." /></>
    ),
  },
  {
    q: "Do you use CNC machines or hand carving?",
    a: (
      <><T k="We use both—and we are always transparent about it. Even on a handmade wooden bed or door, we use precision machine tools for joinery and CNC carving for intricate panel motifs, then finish every piece by hand. Any CNC-carved design is clearly noted." /></>
    ),
  },
  {
    q: "What is Reclaimed Burma Teak (Demolition Timber)?",
    a: (
      <><T k="It is heritage Burma teak recovered from decades-old buildings. Because it has air-seasoned naturally for generations and is rich in natural oils, it is remarkably stable, termite-resistant, and ideal for heirloom beds, doors, and carvings." /></>
    ),
  },
  {
    q: "Can I order something that is not on the website?",
    a: (
      <><T k="Yes. Send us a" />{" "}<Link href="/custom"><T k="custom-order enquiry" /></Link>{" "}<T k="with what you have in mind: the piece, the wood, the size and a photo or sketch if you have one. We reply, agree the design and price with you, and then begin." /></>
    ),
  },
  {
    q: "Can I change or cancel my order?",
    a: (
      <><T k="Yes, as early as you can tell us. Before work starts it is free. After work has started on a made-to-order piece, the refund depends on how far it has gone. See" />{" "}<Link href="/refunds"><T k="cancellations and refunds" /></Link>.
      </>
    ),
  },
  {
    q: "What if my piece arrives damaged?",
    a: (
      <><T k="Tell us within" />{" "}{POLICY.reportWithinHours}{" "}<T k="hours with photos, and we will repair it, replace it or refund it. Natural variation in wood grain and hand carving is not a defect; see our" />{" "}<Link href="/terms"><T k="terms of sale" /></Link>.
      </>
    ),
  },
  {
    q: "How do I track my order?",
    a: (
      <><T k="Use" />{" "}<Link href="/track"><T k="Track your order" /></Link>{" "}<T k="with your order number and the phone number you ordered with. You can also call or message us." /></>
    ),
  },
  {
    q: "Is my information safe?",
    a: (
      <><T k="We collect only what we need to make and deliver your order, and we do not sell it. This site sets no cookies and uses no tracking. Read our" />{" "}<Link href="/privacy"><T k="privacy policy" /></Link>{" "}<T k="and" />{" "}<Link href="/cookies"><T k="cookie policy" /></Link>.
      </>
    ),
  },
];

/** The owner's own questions replace the built-in ones once any are typed in the desktop app. */
export async function FaqView({ texts }: { texts: Texts }) {
  const own = questions(texts["faq.list"] ?? "");
  const list: { q: string; a: ReactNode }[] = own.length ? own : usual(await getSite());
  return (
    <LegalPage
      slot="faq"
      texts={texts}
      title="Questions and answers"
      intro="The things people ask us most. If yours is not here, write or call and we will answer.">
      <div className="stack" style={{ gap: 10 }}>
        {list.map((item) => (
          <details key={item.q} className="card faq">
            <summary>
              <strong><T k={item.q} /></strong>
            </summary>
            <p style={{ marginTop: 10 }}>{typeof item.a === "string" ? <T k={item.a} /> : item.a}</p>
          </details>
        ))}
      </div>
    </LegalPage>
  );
}
