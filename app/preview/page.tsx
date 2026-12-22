import type { Metadata } from "next";
import { Fragment } from "react";
import { AboutView } from "@/components/AboutView";
import { ContactView } from "@/components/ContactView";
import { FaqView } from "@/components/FaqView";
import { HomeView } from "@/components/HomeView";
import { LegalPage } from "@/components/LegalPage";
import { getTexts } from "@/lib/api";
import { say, stepLines, type Texts } from "@/lib/words";

// The owner's look at unpublished words, opened from the desktop app with a key that lasts an hour.
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

const POLICIES = [
  ["terms", "Terms of sale"],
  ["delivery", "Delivery policy"],
  ["refunds", "Cancellations and refunds"],
  ["privacy", "Privacy policy"],
  ["cookies", "Cookie policy"],
];
const CUSTOM_STEPS = "Send your enquiry: Photos, size and wood. Rough ideas are fine.\nWe quote: A price and timeline on WhatsApp, usually after a short call.\nApprove and pay an advance: Pay the advance by UPI to start work.\nWe craft and deliver: You get updates as it moves through the workshop.";

export default async function PreviewPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  let texts: Texts | null = null;
  if (typeof t === "string" && t) {
    try {
      texts = await getTexts(t);
    } catch {
      texts = null;
    }
  }
  if (!texts) {
    return (
      <section className="section">
        <div className="wrap">
          <div className="alert info">This preview link has ended. Press &quot;Preview on website&quot; in the desktop app again.</div>
        </div>
      </section>
    );
  }
  const part = (name: string) => (
    <div className="wrap" style={{ paddingTop: 28 }}>
      <div className="alert info">
        <strong>Preview, not published yet:</strong> {name}
      </div>
    </div>
  );
  return (
    <>
      {part("Home page")}
      <HomeView texts={texts} preview={typeof t === "string" ? t : undefined} />
      {part("About page")}
      <AboutView texts={texts} />
      {part("Contact page")}
      <ContactView texts={texts} />
      {POLICIES.filter(([slot]) => texts[`policy.${slot}`]).map(([slot, title]) => (
        <Fragment key={slot}>
          {part(title)}
          <LegalPage slot={slot} title={title} texts={texts} />
        </Fragment>
      ))}
      {part("Custom order page, top and steps")}
      <div className="wrap stack">
        <h1>{say(texts, "custom.title", "Tell us what to build")}</h1>
        <p>{say(texts, "custom.intro", "Share your idea and a few details. We will send a quote on WhatsApp. You pay an advance only after you approve it.")}</p>
        <ol>
          {stepLines(say(texts, "custom.steps", CUSTOM_STEPS)).map(([title, words]) => (
            <li key={title}>
              <strong>{title}</strong> {words}
            </li>
          ))}
        </ol>
        <h1>{say(texts, "shop.title", "Shop")}</h1>
      </div>
      {part("Questions and answers page")}
      <FaqView texts={texts} />
      {part("Bottom of every page, the line under the logo")}
      <div className="wrap">
        <p>{say(texts, "footer.line", "Wood furniture and carved art, made in our own workshops.")}</p>
      </div>
    </>
  );
}
