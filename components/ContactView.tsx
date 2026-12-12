import Link from "next/link";
import { whatsappUrl } from "@/lib/config";
import { getSite } from "@/lib/settings";
import { say, type Texts } from "@/lib/words";

export async function ContactView({ texts }: { texts: Texts }) {
  const { shop, whatsapp } = await getSite();
  const wa = whatsappUrl("Hello, I would like to know more about your furniture.", whatsapp);
  return (
    <section className="section">
      <div className="wrap stack" style={{ gap: 24, maxWidth: 720 }}>
        <h1>Contact us</h1>
        <p className="muted">{say(texts, "contact.intro", "Visit the workshop, call, or message us. We are happy to talk through an idea before you order.")}</p>
        <div className="card warm stack">
          {texts["contact.address"] && (
            <p style={{ whiteSpace: "pre-line" }}>
              <strong>Workshop:</strong> {texts["contact.address"]}
            </p>
          )}
          {shop.phone && (
            <p>
              <strong>Phone:</strong> <a href={`tel:${shop.phone.replace(/\s/g, "")}`}>{shop.phone}</a>
            </p>
          )}
          {wa && (
            <p>
              <strong>WhatsApp:</strong>{" "}
              <a href={wa} target="_blank" rel="noopener noreferrer">
                +{whatsapp}
              </a>
            </p>
          )}
          {!shop.phone && !whatsapp && <p>Our phone and WhatsApp numbers will appear here soon. Until then, send us an enquiry and we will reply.</p>}
        </div>
        <div className="row">
          <Link href="/custom" className="btn primary">
            Send an enquiry
          </Link>
          <Link href="/shop" className="btn outline">
            Browse the shop
          </Link>
        </div>
      </div>
    </section>
  );
}
