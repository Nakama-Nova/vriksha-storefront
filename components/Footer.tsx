import { T } from "@/components/T";
import Image from "next/image";
import Link from "next/link";
import { getTexts } from "@/lib/api";
import { FACEBOOK_URL, INSTAGRAM_URL } from "@/lib/config";
import { POLICY_LINKS } from "@/lib/legal";
import { getSite } from "@/lib/settings";
import { say } from "@/lib/words";
import { NewsletterForm } from "./NewsletterForm";

import { SiteWidgets } from "./SiteWidgets";

export async function Footer({
  customLinks = [],
  showClock = true,
  showVisitors = true,
}: {
  customLinks?: { href: string; label: string }[];
  showClock?: boolean;
  showVisitors?: boolean;
}) {
  const [texts, { shop, whatsapp }] = await Promise.all([getTexts(), getSite()]);
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="stack" style={{ maxWidth: 320 }}>
          <span className="footer-logo">
            <Image src="/brand/logo.png" alt="Vriksha Studios" width={600} height={792} />
          </span>
          <span className="brand-name">Vriksha Studios</span>
          <p className="small"><T k={say(texts, "footer.line", "Wood furniture and carved art, made in our own workshops.")} /></p>
          {(shop.phone || whatsapp) && <p className="small">{shop.phone || `WhatsApp +${whatsapp}`}</p>}
          <SiteWidgets showClock={showClock} showVisitors={showVisitors} />
          <div className="row small" style={{ gap: 14 }}>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Vriksha Studios on Instagram">
              Instagram
            </a>
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Vriksha Studios on Facebook">
              Facebook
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
              {customLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}><T k={l.label} /></Link>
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
      <small><T k="© Vriksha Studios. All prices in INR." /></small>
    </footer>
  );
}
