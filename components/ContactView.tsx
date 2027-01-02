import { T } from "@/components/T";
import Link from "next/link";
import { getCustomizer, getLocations } from "@/lib/api";
import { FACEBOOK_URL, INSTAGRAM_URL, RAMESH_PHONE, whatsappUrl } from "@/lib/config";
import { getSite } from "@/lib/settings";
import { say, type Texts } from "@/lib/words";
import { LocationMapPreview } from "./LocationMapPreview";

export async function ContactView({ texts }: { texts: Texts }) {
  const [{ shop, whatsapp }, locations, customizer] = await Promise.all([
    getSite(),
    getLocations(),
    getCustomizer(),
  ]);
  const wa = whatsappUrl("Hello, I would like to know more about your furniture.", whatsapp);
  return (
    <section className="section">
      <div className="wrap stack" style={{ gap: 24, maxWidth: 820 }}>
        <h1><T k="Contact us" /></h1>
        <p className="muted"><T k={say(texts, "contact.intro", "Visit the workshop, call, or message us. We are happy to talk through an idea before you order.")} /></p>
        <div className="card warm stack">
          <p style={{ whiteSpace: "pre-line" }}>
            <strong><T k="Workshop:" /></strong> {texts["contact.address"] || shop.address}
          </p>
          {wa && (
            <p>
              <strong><T k="WhatsApp Business:" /></strong>{" "}
              <a href={wa} target="_blank" rel="noopener noreferrer">
                +{whatsapp}
              </a>
            </p>
          )}
          {shop.phone && (
            <p>
              <strong><T k="Chaithanya Moorpa (Proprietor):" /></strong>{" "}
              <a href={`tel:${shop.phone.replace(/\s/g, "")}`}>{shop.phone}</a>
            </p>
          )}
          {RAMESH_PHONE && (
            <p>
              <strong><T k="Moorpa Ramesh (Master Craftsman):" /></strong>{" "}
              <a href={`tel:${RAMESH_PHONE.replace(/\s/g, "")}`}>{RAMESH_PHONE}</a>
            </p>
          )}
          <p>
            <strong>Instagram:</strong>{" "}
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
              @vriksha.studios
            </a>
          </p>
          <p>
            <strong>Facebook:</strong>{" "}
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
              Vriksha Studios
            </a>
          </p>
          <p>
            <strong><T k="Hours:" /></strong> <T k="Mon – Sat · 9:30 AM – 7:00 PM IST" />
          </p>
          {!shop.phone && !whatsapp && <p><T k="Our phone and WhatsApp numbers will appear here soon. Until then, send us an enquiry and we will reply." /></p>}
        </div>
        {customizer.theme.show_locations_map && <LocationMapPreview locations={locations} />}
        <div className="row" style={{ flexWrap: "wrap" }}>
          <Link href="/custom" className="btn primary"><T k="Send an enquiry" /></Link>
          {whatsappUrl("Hello, I would like to book a live video walkthrough of your workshop & timber.", whatsapp) && (
            <a
              href={whatsappUrl("Hello, I would like to book a live video walkthrough of your workshop & timber.", whatsapp)!}
              target="_blank"
              rel="noopener noreferrer"
              className="btn outline"
            >
              <T k="Book a workshop video walkthrough" />
            </a>
          )}
          <Link href="/shop" className="btn outline"><T k="Browse the shop" /></Link>
        </div>
      </div>
    </section>
  );
}
