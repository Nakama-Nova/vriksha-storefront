import { T } from "@/components/T";
import Image from "next/image";
import Link from "next/link";
import { getCustomizer, getPublicPages, getTexts, getVisitors } from "@/lib/api";
import { FACEBOOK_URL, INSTAGRAM_URL } from "@/lib/config";
import { POLICY_LINKS } from "@/lib/legal";
import { getSite } from "@/lib/settings";
import { say } from "@/lib/words";
import { LiveClock } from "./LiveClock";
import { NewsletterForm } from "./NewsletterForm";
import { VisitorCount } from "./VisitorCount";

export async function Footer() {
  const [texts, { shop, whatsapp }, visitors, customizer, customPages] = await Promise.all([
    getTexts(),
    getSite(),
    getVisitors(),
    getCustomizer(),
    getPublicPages(),
  ]);
  const year = new Date().getUTCFullYear();
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="stack" style={{ maxWidth: 320 }}>
          <span className="footer-logo">
            <Image src="/brand/logo.png" alt="Vriksha Studios" width={600} height={792} />
          </span>
          <span className="brand-name">Vriksha Studios</span>
          <p className="small"><strong style={{ color: "var(--gold)" }}><T k="Preserving Heritage Through Wood Arts & Crafts" /></strong><br /><T k={say(texts, "footer.line", "Wood carvings, seasoned timber, and reclaimed Burma teak (demolition) furniture—made in our own workshops since 1983, with CNC-carved designs clearly marked.")} /></p>
          {(shop.phone || whatsapp) && <p className="small">{shop.phone || `WhatsApp +${whatsapp}`}</p>}
          <div className="footer-social">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Vriksha Studios on Instagram">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
              <span>Instagram</span>
            </a>
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Vriksha Studios on Facebook">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.5-1.5h1.7V5c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.5v3H10v8h3.5z" />
              </svg>
              <span>Facebook</span>
            </a>
          </div>
        </div>
        <div className="row" style={{ gap: 56, alignItems: "flex-start" }}>
          <div>
            <h4><T k="Shop" /></h4>
            <ul>
              <li>
                <Link href="/shop"><T k="All pieces" /></Link>
              </li>
              <li>
                <Link href="/shop?type=furniture"><T k="Furniture" /></Link>
              </li>
              <li>
                <Link href="/shop?type=sculpture"><T k="Carvings" /></Link>
              </li>
              <li>
                <Link href="/custom"><T k="Custom orders" /></Link>
              </li>
            </ul>
          </div>
          <div>
            <h4><T k="Help" /></h4>
            <ul>
              <li>
                <Link href="/track"><T k="Track your order" /></Link>
              </li>
              <li>
                <Link href="/downloads"><T k="App downloads" /></Link>
              </li>
              <li>
                <Link href="/cart"><T k="Cart" /></Link>
              </li>
              <li>
                <Link href="/comment"><T k="Share your experience" /></Link>
              </li>
              <li>
                <Link href="/journal"><T k="Journal" /></Link>
              </li>
              <li>
                <Link href="/about"><T k="About us" /></Link>
              </li>
              <li>
                <Link href="/faq"><T k="Questions and answers" /></Link>
              </li>
              <li>
                <Link href="/contact"><T k="Contact" /></Link>
              </li>
              {customPages
                .filter((p) => p.show_in_nav)
                .map((p) => (
                  <li key={p.slug}>
                    <Link href={`/p/${p.slug}`}>{p.title}</Link>
                  </li>
                ))}
            </ul>
          </div>
          <div>
            <h4><T k="Policies" /></h4>
            <ul>
              {POLICY_LINKS.filter((l) => l.href !== "/faq").map((l) => (
                <li key={l.href}>
                  <Link href={l.href}><T k={l.label} /></Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer-news stack" style={{ gap: 10 }}>
          <h4 style={{ margin: 0 }}><T k="Stay in touch" /></h4>
          <p className="small"><T k="New pieces and notes from the workshop, in your inbox now and then." /></p>
          <NewsletterForm source="footer" dark />
        </div>
      </div>
      <div className="footer-meta">
        <small>© {year} <T k="Vriksha Studios. All rights reserved. All prices in INR." /></small>
        <div className="footer-meta-right">
          {customizer.theme.show_visitor_counter && <VisitorCount initial={visitors} />}
          {customizer.theme.show_live_clock && <LiveClock />}
        </div>
      </div>
    </footer>
  );
}
