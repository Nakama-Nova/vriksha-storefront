import Image from "next/image";
import Link from "next/link";
import { getTexts } from "@/lib/api";
import { POLICY_LINKS } from "@/lib/legal";
import { getSite } from "@/lib/settings";
import { say } from "@/lib/words";
import { NewsletterForm } from "./NewsletterForm";

export async function Footer() {
  const [texts, { shop, whatsapp }] = await Promise.all([getTexts(), getSite()]);
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="stack" style={{ maxWidth: 320 }}>
          <span className="footer-logo">
            <Image src="/brand/logo.png" alt="Vriksha Studios" width={600} height={792} />
          </span>
          <span className="brand-name">Vriksha Studios</span>
          <p className="small">{say(texts, "footer.line", "Wood furniture and carved art, made in our own workshops.")}</p>
          {(shop.phone || whatsapp) && <p className="small">{shop.phone || `WhatsApp +${whatsapp}`}</p>}
        </div>
        <div className="row" style={{ gap: 56, alignItems: "flex-start" }}>
          <div>
            <h4>Shop</h4>
            <ul>
              <li>
                <Link href="/shop">All pieces</Link>
              </li>
              <li>
                <Link href="/shop?type=furniture">Furniture</Link>
              </li>
              <li>
                <Link href="/shop?type=sculpture">Carvings</Link>
              </li>
              <li>
                <Link href="/custom">Custom orders</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Help</h4>
            <ul>
              <li>
                <Link href="/track">Track your order</Link>
              </li>
              <li>
                <Link href="/cart">Cart</Link>
              </li>
              <li>
                <Link href="/comment">Share your experience</Link>
              </li>
              <li>
                <Link href="/journal">Journal</Link>
              </li>
              <li>
                <Link href="/about">About us</Link>
              </li>
              <li>
                <Link href="/faq">Questions and answers</Link>
              </li>
              <li>
                <Link href="/contact">Contact</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Policies</h4>
            <ul>
              {POLICY_LINKS.filter((l) => l.href !== "/faq").map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer-news stack" style={{ gap: 10 }}>
          <h4 style={{ margin: 0 }}>Stay in touch</h4>
          <p className="small">New pieces and notes from the workshop, in your inbox now and then.</p>
          <NewsletterForm source="footer" dark />
        </div>
      </div>
      <small>© Vriksha Studios. All prices in INR.</small>
    </footer>
  );
}
