import { T } from "@/components/T";
import Image from "next/image";
import Link from "next/link";
import { FeatureBanner } from "@/components/FeatureBanner";
import { NewsletterForm } from "@/components/NewsletterForm";
import { ProductCard } from "@/components/ProductCard";
import { Testimonials } from "@/components/Testimonials";
import { TrustPoints } from "@/components/TrustPoints";
import {
  getCatalog,
  getCustomizer,
  getLocations,
  getPublicPlugins,
  mediaUrl,
} from "@/lib/api";
import { CARVINGS, type Carving } from "@/lib/art";
import { CATALOGUE_NOTICE } from "@/lib/hours";
import { blocks, say, stepLines, type Texts } from "@/lib/words";
import type { ReactNode } from "react";

// where each card leads and its built-in picture; the words and photos can be changed
const CRAFTS: { href: string; image: Carving }[] = [
  { href: "/shop?type=furniture", image: "furniture" },
  { href: "/shop?type=sculpture", image: "ganesha-painted" },
  { href: "/custom", image: "door" },
];
const ORIGINAL = {
  crafts_title: "Shop by craft",
  crafts: "Furniture\nChairs, tables, beds and storage in solid wood.\n\nWood carvings\nWall panels, idols, door frames and decor.\n\nCustom orders\nTell us what you need. We design and build it.",
  featured_title: "Pieces from our workshop",
  workshop_points: "You see the price and the making time before you pay anything.\nPieces are made to order, so you can ask for another size, wood or finish.\nOur own team delivers and sets it up.",
  how_title: "How an order works",
  how_intro: "No online payment, no surprises. A real person talks to you before any money changes hands.",
  news_title: "Notes from the workshop",
  news_text: "New pieces, wood and care advice, and how custom orders come together. A short email now and then.",
};

const HOW = [
  "Choose or describe: Add a piece to your cart, or send us your idea for a custom one.",
  "We call you: We confirm the price, the wood and the delivery day with you.",
  "Pay by UPI: An advance for made-to-order pieces. Pieces in stock can be paid on delivery.",
  "We craft and deliver: Our own team brings it to your door and sets it up.",
].join("\n");

/** The home page. The preview page shows it with the owner's drafts. */
export async function HomeView({ texts, preview }: { texts: Texts; preview?: string }) {
  // The owner's own photo (desktop app, Website editor), or the one built into the site.
  const photo = (key: string, built: string) => (texts[key] ? mediaUrl(texts[key]) : built);
  const caption = say(texts, "home.workshop_caption", "The family's own advertisement, Madras, 1983.");
  const get = (name: keyof typeof ORIGINAL) => say(texts, `home.${name}`, ORIGINAL[name]);
  const crafts = blocks(get("crafts"));
  const [products, customizer, plugins] = await Promise.all([
    getCatalog(),
    getCustomizer(preview),
    getPublicPlugins(),
  ]);
  const locations = customizer.theme.show_locations_map ? await getLocations() : [];
  const featured = (products ?? []).slice(0, 4);
  const popular = (products ?? []).filter((p) => p.ribbon === "bestseller" || p.in_stock).slice(0, 4);

  const sectionsMap: Record<string, ReactNode> = {
    hero: (
      <section className="hero" key="hero">
        <div className="wrap">
          <div className="stack" style={{ gap: 22 }}>
            <span className="eyebrow"><T k={say(texts, "home.eyebrow", "Handcrafted wood furniture & carvings")} /></span>
            <h1><T k={say(texts, "home.headline", "Wood that remembers the hands that shaped it.")} /></h1>
            <p className="lead">
              <T k={say(texts, "home.intro", "Solid-wood furniture and carved temple art, crafted in our own workshop. Choose a piece you love, or tell us what you have in mind and we will build it.")} />
            </p>
            <div className="row">
              <Link href="/shop" className="btn primary"><T k="Browse the collection" /></Link>
              {plugins.enable_custom_orders && (
                <Link href="/custom" className="btn outline"><T k="Request a custom piece" /></Link>
              )}
            </div>
            <p className="small muted"><T k={say(texts, "home.note", "Nothing to pay online. We call you to confirm before you pay anything.")} /></p>
          </div>
          <div className="hero-art">
            <Image
              src={photo("photo.hero_left", "/carvings/balaji.webp")}
              alt={texts["photo.hero_left"] ? "From our workshop" : "Lord Balaji carved in wood"}
              width={440}
              height={1000}
              priority
            />
            <Image
              src={photo("photo.hero_right", "/carvings/ganesha-painted.webp")}
              alt={texts["photo.hero_right"] ? "From our workshop" : "Painted Ganesha wood carving"}
              width={489}
              height={1000}
              priority
            />
          </div>
        </div>
      </section>
    ),
    feature_banner: <FeatureBanner key="feature_banner" />,
    trust_strip: (
      <section className="trust-strip" aria-label="Why buy from us" key="trust_strip">
        <div className="wrap">
          <TrustPoints />
        </div>
      </section>
    ),
    crafts: (
      <section className="section" key="crafts">
        <div className="wrap stack" style={{ gap: 28 }}>
          <h2><T k={get("crafts_title")} /></h2>
          <div className="cats">
            {CRAFTS.map((c, i) => {
              const [title = "", ...words] = crafts[i] ?? [];
              const own = texts[`photo.craft_${i + 1}`];
              return (
                <Link key={c.href} href={c.href} className="card warm stack" style={{ textDecoration: "none" }}>
                  <div className="card-img" aria-hidden="true">
                    <Image src={own ? mediaUrl(own) : `/carvings/${c.image}.webp`} alt="" width={CARVINGS[c.image][0]} height={CARVINGS[c.image][1]} />
                  </div>
                  <h3><T k={title} /></h3>
                  <p className="muted"><T k={words.join(" ")} /></p>
                  <span className="price"><T k="Browse →" /></span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    ),
    featured: (
      <section className="section" style={{ paddingTop: 0 }} key="featured">
        <div className="wrap stack" style={{ gap: 28 }}>
          <div className="row between">
            <h2><T k={get("featured_title")} /></h2>
            <Link href="/shop" className="price"><T k="See everything →" /></Link>
          </div>
          {products === null ? (
            <div className="alert info"><T k={CATALOGUE_NOTICE} /></div>
          ) : featured.length ? (
            <div className="grid-products">
              {featured.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          ) : (
            <div className="alert info"><T k="New pieces are being photographed. Meanwhile, tell us what you would like made." /></div>
          )}
        </div>
      </section>
    ),
    popular: popular.length > 0 ? (
      <section className="section" style={{ paddingTop: 0 }} key="popular">
        <div className="wrap stack" style={{ gap: 28 }}>
          <div className="row between">
            <h2><T k="Ready & popular pieces" /></h2>
            <Link href="/shop" className="price"><T k="Browse all →" /></Link>
          </div>
          <div className="grid-products">
            {popular.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>
    ) : null,
    workshop: (
      <section className="section" aria-labelledby="workshop" key="workshop">
        <div className="wrap workshop">
          <div className="stack" style={{ gap: 16 }}>
            <span className="eyebrow"><T k="Our workshop" /></span>
            <h2 id="workshop"><T k={say(texts, "home.workshop_title", "Made by a family of wood carvers")} /></h2>
            <p style={{ whiteSpace: "pre-line" }}>
              <T k={say(
                texts,
                "home.workshop_story",
                "Vriksha Studios grew out of a family of wood carvers. Our founder's grandfather, M. Subramani Achari of Puthur, made quality wooden carving, temple replicas among it. We still hold to that line today, in furniture and carved art from our own workshop.",
              )} />
            </p>
            <ul className="tick">
              {get("workshop_points")
                .split("\n")
                .filter((line) => line.trim())
                .map((line) => (
                  <li key={line}><T k={line} /></li>
                ))}
            </ul>
            <div className="row">
              <Link href="/about" className="btn outline"><T k="Read our story" /></Link>
              {plugins.enable_custom_orders && (
                <Link href="/custom" className="btn primary"><T k="Ask for a custom piece" /></Link>
              )}
            </div>
          </div>
          <figure className="workshop-fig">
            <Image
              src={photo("photo.workshop", "/about/subramani-achary-souvenir-1983.png")}
              alt={texts["photo.workshop"] ? caption : "A 1983 advertisement: With Best Compliments From Mr. M. Subramani Achary, Puthur. Makers of quality wooden carving (temple replicas)."}
              width={935}
              height={705}
              sizes="(max-width: 860px) 100vw, 520px"
            />
            <figcaption className="small muted"><T k={caption} /></figcaption>
          </figure>
        </div>
      </section>
    ),
    testimonials: plugins.enable_reviews ? <Testimonials key="testimonials" /> : null,
    how_it_works: (
      <section className="section warm" aria-labelledby="how" key="how_it_works">
        <div className="wrap stack" style={{ gap: 28 }}>
          <div className="stack" style={{ gap: 8 }}>
            <h2 id="how"><T k={get("how_title")} /></h2>
            <p className="muted" style={{ maxWidth: "60ch" }}><T k={get("how_intro")} /></p>
          </div>
          <ol className="how">
            {stepLines(say(texts, "home.steps", HOW)).map(([title, text], i) => (
              <li key={title}>
                <span className="num">{i + 1}</span>
                <strong><T k={title} /></strong>
                <span className="muted small"><T k={text} /></span>
              </li>
            ))}
          </ol>
          <div className="row">
            <Link href="/shop" className="btn primary"><T k="Start with the collection" /></Link>
            <Link href="/faq" className="btn outline"><T k="Read common questions" /></Link>
          </div>
        </div>
      </section>
    ),
    newsletter: (
      <section className="section" key="newsletter">
        <div className="wrap">
          <div className="card warm stack" style={{ gap: 12, maxWidth: 640 }}>
            <h2><T k={get("news_title")} /></h2>
            <p className="muted"><T k={get("news_text")} /></p>
            <NewsletterForm source="home" />
            <Link href="/journal" className="small"><T k="Or read the Journal →" /></Link>
          </div>
        </div>
      </section>
    ),
    cta_band: plugins.enable_custom_orders ? (
      <section className="cta-band" key="cta_band">
        <div className="wrap">
          <div className="stack">
            <h2><T k={say(texts, "home.cta_title", "Have a design in mind?")} /></h2>
            <p><T k={say(texts, "home.cta_text", "Send us a sketch or a photo. We quote, you approve, we build.")} /></p>
          </div>
          <Link href="/custom" className="btn gold"><T k="Request a custom piece" /></Link>
        </div>
      </section>
    ) : null,
  };

  return (
    <>
      {customizer.sections
        .filter((s) => s.enabled && s.id in sectionsMap)
        .map((s) => sectionsMap[s.id])}
      {locations.length > 0 && (
        <section className="section" aria-label="Our workshops and showrooms">
          <div className="wrap stack" style={{ gap: 18 }}>
            <h2><T k="Visit our workshops & showrooms" /></h2>
            <div className="grid2">
              {locations.map((loc) => (
                <div className="card warm stack" key={loc.id} style={{ gap: 6 }}>
                  <strong>{loc.name}</strong>
                  {(loc.address || loc.city) && (
                    <span className="small muted">
                      {[loc.address, loc.city].filter(Boolean).join(", ")}
                    </span>
                  )}
                  {loc.phone && <span className="small">{loc.phone}</span>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
