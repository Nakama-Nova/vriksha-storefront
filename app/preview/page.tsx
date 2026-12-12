import type { Metadata } from "next";
import { AboutView } from "@/components/AboutView";
import { ContactView } from "@/components/ContactView";
import { FaqView } from "@/components/FaqView";
import { HomeView } from "@/components/HomeView";
import { getTexts } from "@/lib/api";
import { say, type Texts } from "@/lib/words";

// The owner's look at unpublished words, opened from the desktop app with a key that lasts an hour.
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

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
      <HomeView texts={texts} />
      {part("About page")}
      <AboutView texts={texts} />
      {part("Contact page")}
      <ContactView texts={texts} />
      {part("Questions and answers page")}
      <FaqView texts={texts} />
      {part("Bottom of every page, the line under the logo")}
      <div className="wrap">
        <p>{say(texts, "footer.line", "Wood furniture and carved art, made in our own workshops.")}</p>
      </div>
    </>
  );
}
