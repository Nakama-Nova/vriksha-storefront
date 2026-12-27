import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { CartDrawer } from "@/components/CartDrawer";
import { CompareBar } from "@/components/CompareBar";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MobileBottomBar } from "@/components/MobileBottomBar";
import { OvernightNotice } from "@/components/OvernightNotice";
import { PageBanner } from "@/components/PageBanner";
import { PageViews } from "@/components/PageViews";
import { Preferences } from "@/components/Preferences";
import { QuickViewModal } from "@/components/QuickViewModal";
import { SearchModal } from "@/components/SearchModal";
import { T } from "@/components/T";
import { SideArt } from "@/components/SideArt";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { WishlistDrawer } from "@/components/WishlistDrawer";
import { FACEBOOK_URL, INSTAGRAM_URL, SITE_URL } from "@/lib/config";
import { getCatalog, getCustomizer, getPublicPlugins } from "@/lib/api";
import { getSite } from "@/lib/settings";
import "./globals.css";

const heading = Cormorant_Garamond({ variable: "--font-heading", subsets: ["latin"], weight: ["600", "700"] });
const body = Inter({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Vriksha Studios · Heirloom Solid-Wood Furniture & Temple Carvings", template: "%s · Vriksha Studios" },
  description: "Seasoned solid-wood furniture and carved temple art, made to order in our own heritage workshop with handmade joinery and clearly marked CNC-carved designs. Zero upfront charge until we call to confirm.",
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
  sameAs: [INSTAGRAM_URL, FACEBOOK_URL],
};

// Applies the saved language and text size before the page is first drawn
const BOOT = `try{var d=document.documentElement,l=localStorage.getItem("vriksha-lang"),s=localStorage.getItem("vriksha-text");if(/^(te|ta|kn|hi)$/.test(l))d.lang=l;if(/^(large|xlarge)$/.test(s))d.dataset.text=s}catch(e){}`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [{ shop, whatsapp }, customizer, plugins, catalog] = await Promise.all([getSite(), getCustomizer(), getPublicPlugins(), getCatalog()]);
  const products = catalog ?? [];
  const accent = /^#[0-9A-Fa-f]{6}$/.test(customizer.theme.accent_color) ? customizer.theme.accent_color : undefined;
  return (
    <html
      lang="en"
      className={`${heading.variable} ${body.variable}`}
      data-theme={customizer.theme.preset}
      style={accent ? ({ "--gold": accent } as React.CSSProperties) : undefined}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        <a className="skip" href="#main">
          <T k="Skip to content" />
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ ...orgLd, ...(shop.phone ? { telephone: shop.phone } : {}) }).replace(/</g, "\\u003c") }} />
        <PageViews />
        <Preferences />
        <OvernightNotice whatsapp={whatsapp} />
        <AnnouncementBar />
        <Header />
        <PageBanner />
        <SideArt />
        <main id="main">{children}</main>
        <Footer />
        <CartDrawer whatsapp={whatsapp} />
        <WishlistDrawer products={products} whatsapp={whatsapp} />
        <SearchModal products={products} />
        <QuickViewModal />
        <CompareBar products={products} />
        <MobileBottomBar />
        {plugins.enable_whatsapp_button && <WhatsAppButton />}
        <Analytics />
      </body>
    </html>
  );
}
