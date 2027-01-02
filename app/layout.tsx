import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageBanner } from "@/components/PageBanner";
import { PageViews } from "@/components/PageViews";
import { Preferences } from "@/components/Preferences";
import { T } from "@/components/T";
import { SideArt } from "@/components/SideArt";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { getCustomizer, getPublicPages, getPublicPlugins } from "@/lib/api";
import { FACEBOOK_URL, INSTAGRAM_URL, SITE_URL } from "@/lib/config";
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
  sameAs: [INSTAGRAM_URL, FACEBOOK_URL],
};

// Applies the saved language and text size before the page is first drawn
const BOOT = `try{var d=document.documentElement,l=localStorage.getItem("vriksha-lang"),s=localStorage.getItem("vriksha-text");if(/^(te|ta|kn|hi)$/.test(l))d.lang=l;if(/^(large|xlarge)$/.test(s))d.dataset.text=s}catch(e){}`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [{ shop }, customizer, pages, plugins] = await Promise.all([
    getSite(),
    getCustomizer(),
    getPublicPages(),
    getPublicPlugins(),
  ]);
  const preset = customizer.theme.preset || "heritage";
  const accent = /^#[0-9A-Fa-f]{6}$/.test(customizer.theme.accent_color || "")
    ? customizer.theme.accent_color
    : undefined;
  const navPages = pages
    .filter((p) => p.published && p.show_in_nav)
    .map((p) => ({ href: `/p/${p.slug}`, label: p.title }));

  return (
    <html
      lang="en"
      data-theme={preset}
      style={accent ? ({ "--gold": accent } as React.CSSProperties) : undefined}
      className={`${heading.variable} ${body.variable}`}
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
        <AnnouncementBar />
        <Header customLinks={navPages} enableCustomOrders={plugins.enable_custom_orders} />
        <PageBanner />
        <SideArt />
        <main id="main">{children}</main>
        <Footer
          customLinks={navPages}
          showClock={customizer.theme.show_live_clock}
          showVisitors={customizer.theme.show_visitor_counter}
        />
        {plugins.enable_whatsapp_button && <WhatsAppButton />}
        <Analytics />
      </body>
    </html>
  );
}
