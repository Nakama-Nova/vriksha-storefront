import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import s from "./about.module.css";

const TITLE = "Vriksha Studios | Three Generations of Wood Craft Since 1978";
const DESCRIPTION =
  "Discover the Moorpa family's woodworking legacy since 1978. Three generations of traditional temple replicas, fine wood carvings, furniture and handcrafted creations.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "Traditional wood carving",
    "wooden temple replicas",
    "handcrafted wooden furniture",
    "Indian wood artisans",
    "custom wood carvings",
  ],
  alternates: { canonical: "/about" },
};

const TIMELINE = [
  { year: "1978", title: "The Beginning", text: "Moorpa Subramanyam (Achari) establishes the family woodworking and carving tradition." },
  { year: "1990", title: "The Next Generation", text: "Moorpa Ramesh begins learning and working alongside his father." },
  { year: "2006", title: "A New Responsibility", text: "Following his father's passing, Ramesh independently carries forward the craft." },
  { year: "2021", title: "The End of an Era", text: "Ramesh's active period of carrying forward the family craft concludes." },
  { year: "Today", title: "Vriksha Studios", text: "Chaithanya brings a new brand identity and contemporary vision to the family legacy." },
];

const CREATIONS = [
  {
    title: "Temple Replicas & Traditional Carvings",
    text: "Wooden temple replicas and detailed carvings inspired by traditional Indian temple architecture, heritage and artistry.",
  },
  { title: "Fine Wooden Carvings", text: "Intricate handcrafted wooden artwork that celebrates traditional carving techniques and artisan skill." },
  { title: "Furniture", text: "Thoughtfully crafted wooden furniture that combines functionality, durability and timeless aesthetics." },
  {
    title: "Antiques & Heritage-Inspired Pieces",
    text: "Unique wooden pieces inspired by traditional designs, heritage aesthetics and the beauty of aged craftsmanship.",
  },
  { title: "Custom Woodwork", text: "Bespoke creations developed around individual ideas, requirements and artistic vision." },
];

function Chapter({
  id,
  label,
  name,
  role,
  years,
  children,
}: {
  id: string;
  label: string;
  name: string;
  role?: string;
  years: string;
  children: React.ReactNode;
}) {
  return (
    <section className="section" aria-labelledby={id}>
      <div className={`wrap ${s.chapter}`}>
        <div className={s.side}>
          <span className="eyebrow">{label}</span>
          <p className={s.years}>{years}</p>
        </div>
        <div className={s.text}>
          <h2 id={id}>{name}</h2>
          {role && <p className={s.role}>{role}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <>
      <header className={s.hero}>
        <div className={`wrap ${s.narrow}`}>
          <span className="eyebrow">Our History &amp; Legacy</span>
          <h1>
            Three Generations. Since 1978.
            <span>One Living Legacy.</span>
          </h1>
          <p className={s.lead}>A family tradition of fine woodworking, temple replicas, furniture and handcrafted wooden art.</p>
          <p>Some traditions are not simply inherited. They are learned, practiced, preserved and passed down through generations.</p>
          <p>
            Vriksha Studios is rooted in a family tradition of woodworking and fine wood carving that began in 1978. What started with the
            hands and vision of a traditional artisan has grown into a continuing legacy of temple replicas, intricate wooden carvings,
            furniture and heritage-inspired creations.
          </p>
          <p>Across three generations, the tools, techniques and vision have evolved, but our respect for craftsmanship remains unchanged.</p>
          <p className={s.est}>Established 1978</p>
        </div>
      </header>

      <section className={s.timelineBand} aria-label="Timeline">
        <ol className={`wrap ${s.timeline}`}>
          {TIMELINE.map((t) => (
            <li key={t.year}>
              <span className={s.year}>{t.year}</span>
              <h3>{t.title}</h3>
              <p>{t.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <Chapter id="beginning" label="The Beginning" name="Moorpa Subramanyam (Achari)" years="1978 – 2006">
        <p>Our story began with Moorpa Subramanyam, a traditional wood-carving artisan from Puthur, known as Achari.</p>
        <p>
          Beginning in 1978, he dedicated his life to traditional wooden craftsmanship, creating temple replicas and intricate wooden
          carvings inspired by Indian heritage and architecture.
        </p>
        <p>His craftsmanship extended to work associated with several institutions, organisations and commercial establishments, including:</p>
        <ul>
          <li>Victoria Technical Institute (VTI), Chennai</li>
          <li>Tamil Nadu Government Poompuhar</li>
          <li>Radha Silks</li>
          <li>Sundari Silks</li>
          <li>Various NGOs and other organisations</li>
        </ul>
        <p>His work represented a dedication to quality, precision and the artistic traditions of Indian woodworking.</p>
        <p>
          A remarkable piece of this history survives in the Silver Jubilee Souvenir of the Victoria Technical Institute Staff Recreation
          Club, Madras, dated 28 August 1983. The publication carries an advertisement under the name M. Subramani Achary, Puthur,
          describing the maker of quality wooden carvings, including temple replicas.
        </p>
        <p>He passed away in 2006, leaving behind more than a body of work: a craft, a reputation and a tradition for the next generation to carry forward.</p>
      </Chapter>

      <section className={s.archive} aria-labelledby="archive">
        <figure className={`wrap ${s.exhibit}`}>
          <div>
            <h2 id="archive">Victoria Technical Institute Staff Recreation Club – Silver Jubilee Souvenir</h2>
            <p>Madras · 28 August 1983</p>
          </div>
          <Image
            src="/about/subramani-achary-souvenir-1983.png"
            alt="Moorpa Subramanyam Achari 1983 wooden carving advertisement: With Best Compliments From Mr. M. Subramani Achary, Puthur. Makers of quality wooden carving (temple replicas)."
            width={935}
            height={705}
            sizes="(max-width: 820px) 100vw, 780px"
          />
          <figcaption>
            <p className={s.caption}>
              An archival record of our family&apos;s traditional woodworking heritage. The 1983 souvenir carries the name M. Subramani
              Achary, Puthur, and references quality wooden carvings and temple replicas.
            </p>
            <p className="small">
              From the Silver Jubilee Souvenir of the Victoria Technical Institute Staff Recreation Club, Madras, 28 August 1983. The name
              is printed there as &ldquo;Mr. M. Subramani Achary&rdquo;.
            </p>
          </figcaption>
        </figure>
      </section>

      <Chapter id="continuation" label="The Continuation" name="Moorpa Ramesh" role="Fine Wood Carving Artisan" years="1990 – 2021">
        <p>The next chapter began in 1990 with his son, Moorpa Ramesh.</p>
        <p>Learning and working alongside his father, Ramesh developed his own expertise in traditional woodworking and fine wood carving.</p>
        <p>From 1990 to 2006, the father-and-son journey represented the passing of knowledge, skills and artistic discipline from one generation to another.</p>
        <p>Following his father&apos;s passing in 2006, Ramesh independently continued the family craftsmanship until 2021.</p>
        <p>For more than three decades, his dedication helped preserve the family&apos;s traditional woodworking identity and kept the craft alive through changing times.</p>
        <p>His journey stands as an important chapter in our family&apos;s history.</p>
      </Chapter>

      <div className={s.rule} />

      <Chapter id="new-chapter" label="The New Chapter" name="Chaithanya Moorpa" role="Founder, Vriksha Studios" years="The Legacy Continues">
        <p>Today, the family tradition enters a new chapter with Chaithanya Moorpa, the next generation.</p>
        <p>
          After pursuing a career in technology and working as a Software Engineer at Tech Mahindra, Chaithanya chose to reconnect with his
          family&apos;s roots and take forward the heritage that has been part of his family for generations.
        </p>
        <p>With a new identity, Vriksha Studios, the vision is to preserve traditional craftsmanship while introducing a contemporary approach to design, branding, customer experience and business.</p>
        <p>The intention is not to leave the past behind, but to give it a future.</p>
        <p>By bringing together generations of artisan knowledge and a modern entrepreneurial perspective, Vriksha Studios aims to make traditional wooden art and craftsmanship relevant to a new generation.</p>
      </Chapter>

      <section className="section warm" aria-labelledby="create">
        <div className="wrap">
          <h2 id="create">What We Create</h2>
          <ul className={s.creations}>
            {CREATIONS.map((c) => (
              <li key={c.title}>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="philosophy">
        <div className={`wrap ${s.narrow}`}>
          <h2 id="philosophy">Our Philosophy</h2>
          <p className={s.lead}>We believe wood is more than a material. It carries character, history and the potential to become something timeless.</p>
          <p>Every creation is an opportunity to respect the natural beauty of wood, celebrate the artisan&apos;s skill and preserve the traditions that shaped our identity.</p>
          <p>We are committed to carrying forward the craftsmanship that began generations ago while embracing new ideas and possibilities.</p>
        </div>
      </section>

      <section className={`cta-band ${s.closing}`} aria-labelledby="tradition">
        <div className={s.narrow}>
          <h2 id="tradition">Three Generations. One Continuing Tradition.</h2>
          <p>From Moorpa Subramanyam in 1978, to Moorpa Ramesh, and now Chaithanya Moorpa through Vriksha Studios.</p>
          <p>The generations have changed. The approach has evolved. The identity has grown.</p>
          <p>But the foundation remains the same: a deep respect for wood, craftsmanship and the art of creating something meaningful.</p>
          <p>
            <strong>The name has evolved. The vision has grown. But the craftsmanship remains.</strong>
          </p>
          <p className={s.brand}>Vriksha Studios</p>
          <p className={s.motto}>Not Made. Revealed.</p>
          <p>Explore our creations or share your idea for a custom piece.</p>
          <div className={`row ${s.actions}`}>
            <Link href="/shop" className="btn gold">
              Explore Our Collection
            </Link>
            <Link href="/custom" className={`btn ${s.ghost}`}>
              Request a Custom Creation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
