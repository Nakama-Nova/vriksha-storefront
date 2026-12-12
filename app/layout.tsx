import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageBanner } from "@/components/PageBanner";
import { PageViews } from "@/components/PageViews";
import { SideArt } from "@/components/SideArt";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SITE_URL } from "@/lib/config";
import { getSite } from "@/lib/settings";
import "./globals.css";

const heading = Cormorant_Garamond({ variable: "--font-heading", subsets: ["latin"], weight: ["600", "700"] });
const body = Inter({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Vriksha Studios · Wood furniture and carvings", template: "%s · Vriksha Studios" },
  description: "Handcrafted solid-wood furniture and carved temple art, made to order in our own workshop. Custom pieces on request. Nothing to pay online.",
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "Vriksha Studios",
    type: "website",
    locale: "en_IN",
    images: [{ url: "/brand/logo.png", width: 600, height: 792, alt: "Vriksha Studios" }],
  },
  twitter: { card: "summary" },
};

// Tells Google who we are: shown in search results beside the site name
const orgLd = {
  "@context": "https://schema.org",
  "@type": "FurnitureStore",
  name: "Vriksha Studios",
  url: SITE_URL,
  logo: `${SITE_URL}/brand/logo.png`,
  description: "Handcrafted solid-wood furniture and carved temple art, made to order in our own workshop.",
  areaServed: "IN",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { shop } = await getSite();
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ ...orgLd, ...(shop.phone ? { telephone: shop.phone } : {}) }).replace(/</g, "\\u003c") }} />
        <PageViews />
        <AnnouncementBar />
        <Header />
        <PageBanner />
        <SideArt />
        <main id="main">{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
