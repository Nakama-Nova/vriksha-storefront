import Image from "next/image";
import Link from "next/link";
import s from "@/app/about/about.module.css";
import { Prose } from "@/components/Prose";
import { blocks, say, type Texts } from "@/lib/words";

// The words built into the page. Each can be changed from the desktop app (Website editor).
const ORIGINAL = {
  first_years: "1978 – 2006",
  second_years: "1990 – 2021",
  third_years: "The Legacy Continues",
  third_role: "Founder, Vriksha Studios",
  closing_title: "Three Generations. One Continuing Tradition.",
  closing_text: "From Moorpa Subramanyam in 1978, to Moorpa Ramesh, and now Chaithanya Moorpa through Vriksha Studios.\n\nThe generations have changed. The approach has evolved. The identity has grown.\n\nBut the foundation remains the same: a deep respect for wood, craftsmanship and the art of creating something meaningful.\n\nThe name has evolved. The vision has grown. But the craftsmanship remains.",
  title: "Three Generations. Since 1978.\nOne Living Legacy.",
  lead: "A family tradition of fine woodworking, temple replicas, furniture and handcrafted wooden art.",
  intro: "Some traditions are not simply inherited. They are learned, practiced, preserved and passed down through generations.\n\nVriksha Studios is rooted in a family tradition of woodworking and fine wood carving that began in 1978. What started with the hands and vision of a traditional artisan has grown into a continuing legacy of temple replicas, intricate wooden carvings, furniture and heritage-inspired creations.\n\nAcross three generations, the tools, techniques and vision have evolved, but our respect for craftsmanship remains unchanged.",
  timeline: "1978\nThe Beginning\nMoorpa Subramanyam (Achari) establishes the family woodworking and carving tradition.\n\n1990\nThe Next Generation\nMoorpa Ramesh begins learning and working alongside his father.\n\n2006\nA New Responsibility\nFollowing his father's passing, Ramesh independently carries forward the craft.\n\n2021\nThe End of an Era\nRamesh's active period of carrying forward the family craft concludes.\n\nToday\nVriksha Studios\nChaithanya brings a new brand identity and contemporary vision to the family legacy.",
  first_name: "Moorpa Subramanyam (Achari)",
  first_story: "Our story began with Moorpa Subramanyam, a traditional wood-carving artisan from Puthur, known as Achari.\n\nBeginning in 1978, he dedicated his life to traditional wooden craftsmanship, creating temple replicas and intricate wooden carvings inspired by Indian heritage and architecture.\n\nHis craftsmanship extended to work associated with several institutions, organisations and commercial establishments, including:\n\n- Victoria Technical Institute (VTI), Chennai\n- Tamil Nadu Government Poompuhar\n- Radha Silks\n- Sundari Silks\n- Various NGOs and other organisations\n\nHis work represented a dedication to quality, precision and the artistic traditions of Indian woodworking.\n\nA remarkable piece of this history survives in the Silver Jubilee Souvenir of the Victoria Technical Institute Staff Recreation Club, Madras, dated 28 August 1983. The publication carries an advertisement under the name M. Subramani Achary, Puthur, describing the maker of quality wooden carvings, including temple replicas.\n\nHe passed away in 2006, leaving behind more than a body of work: a craft, a reputation and a tradition for the next generation to carry forward.",
  second_name: "Moorpa Ramesh",
  second_story: "The next chapter began in 1990 with his son, Moorpa Ramesh.\n\nLearning and working alongside his father, Ramesh developed his own expertise in traditional woodworking and fine wood carving.\n\nFrom 1990 to 2006, the father-and-son journey represented the passing of knowledge, skills and artistic discipline from one generation to another.\n\nFollowing his father's passing in 2006, Ramesh independently continued the family craftsmanship until 2021.\n\nFor more than three decades, his dedication helped preserve the family's traditional woodworking identity and kept the craft alive through changing times.\n\nHis journey stands as an important chapter in our family's history.",
  third_name: "Chaithanya Moorpa",
  third_story: "Today, the family tradition enters a new chapter with Chaithanya Moorpa, the next generation.\n\nAfter pursuing a career in technology and working as a Software Engineer at Tech Mahindra, Chaithanya chose to reconnect with his family's roots and take forward the heritage that has been part of his family for generations.\n\nWith a new identity, Vriksha Studios, the vision is to preserve traditional craftsmanship while introducing a contemporary approach to design, branding, customer experience and business.\n\nThe intention is not to leave the past behind, but to give it a future.\n\nBy bringing together generations of artisan knowledge and a modern entrepreneurial perspective, Vriksha Studios aims to make traditional wooden art and craftsmanship relevant to a new generation.",
  creations: "Temple Replicas & Traditional Carvings\nWooden temple replicas and detailed carvings inspired by traditional Indian temple architecture, heritage and artistry.\n\nFine Wooden Carvings\nIntricate handcrafted wooden artwork that celebrates traditional carving techniques and artisan skill.\n\nFurniture\nThoughtfully crafted wooden furniture that combines functionality, durability and timeless aesthetics.\n\nAntiques & Heritage-Inspired Pieces\nUnique wooden pieces inspired by traditional designs, heritage aesthetics and the beauty of aged craftsmanship.\n\nCustom Woodwork\nBespoke creations developed around individual ideas, requirements and artistic vision.",
  philosophy: "We believe wood is more than a material. It carries character, history and the potential to become something timeless.\n\nEvery creation is an opportunity to respect the natural beauty of wood, celebrate the artisan's skill and preserve the traditions that shaped our identity.\n\nWe are committed to carrying forward the craftsmanship that began generations ago while embracing new ideas and possibilities.",
};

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

export function AboutView({ texts }: { texts: Texts }) {
  const get = (name: keyof typeof ORIGINAL) => say(texts, `about.${name}`, ORIGINAL[name]);
  const title = get("title").split("\n");
  return (
    <>
      <header className={s.hero}>
        <div className={`wrap ${s.narrow}`}>
          <span className="eyebrow">Our History &amp; Legacy</span>
          <h1>
            {title.length > 1 ? title.slice(0, -1).join(" ") : title[0]}
            {title.length > 1 && <span>{title[title.length - 1]}</span>}
          </h1>
          <p className={s.lead}>{get("lead")}</p>
          <Prose text={get("intro")} />
          <p className={s.est}>Established 1978</p>
        </div>
      </header>

      <section className={s.timelineBand} aria-label="Timeline">
        <ol className={`wrap ${s.timeline}`}>
          {blocks(get("timeline")).map(([year, title, ...rest]) => (
            <li key={year + title}>
              <span className={s.year}>{year}</span>
              <h3>{title}</h3>
              <p>{rest.join(" ")}</p>
            </li>
          ))}
        </ol>
      </section>

      <Chapter id="beginning" label="The Beginning" name={get("first_name")} years={get("first_years")}>
        <Prose text={get("first_story")} />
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

      <Chapter id="continuation" label="The Continuation" name={get("second_name")} role="Fine Wood Carving Artisan" years={get("second_years")}>
        <Prose text={get("second_story")} />
      </Chapter>

      <div className={s.rule} />

      <Chapter id="new-chapter" label="The New Chapter" name={get("third_name")} role={get("third_role")} years={get("third_years")}>
        <Prose text={get("third_story")} />
      </Chapter>

      <section className="section warm" aria-labelledby="create">
        <div className="wrap">
          <h2 id="create">What We Create</h2>
          <ul className={s.creations}>
            {blocks(get("creations")).map(([title, ...rest]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{rest.join(" ")}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="philosophy">
        <div className={`wrap ${s.narrow}`}>
          <h2 id="philosophy">Our Philosophy</h2>
          {get("philosophy")
            .split(/\n\s*\n/)
            .map((p, i) => (
              <p key={i} className={i ? undefined : s.lead}>
                {p}
              </p>
            ))}
        </div>
      </section>

      <section className="section warm" aria-labelledby="registrations">
        <div className={`wrap ${s.narrow} stack`} style={{ gap: 16 }}>
          <h2 id="registrations">Workshop &amp; Government Registrations</h2>
          <div className="grid2">
            <div className="card stack" style={{ gap: 6 }}>
              <strong>Registered Micro Enterprise</strong>
              <span className="small muted">UDYAM: <code>UDYAM-AP-23-0182047</code></span>
              <span className="small muted">AP Labour Dept Reg: <code>AP-23-32-004-04537183</code></span>
            </div>
            <div className="card stack" style={{ gap: 6 }}>
              <strong>Heritage Workshop Location</strong>
              <span className="small muted">Thorur Village, Puthur Mandal, Tirupati District, Andhra Pradesh</span>
              <span className="small muted">Handmade joinery · Precision tooling · Clearly marked CNC-carved designs</span>
            </div>
          </div>
        </div>
      </section>

      <section className={`cta-band ${s.closing}`} aria-labelledby="tradition">
        <div className={s.narrow}>
          <h2 id="tradition">{get("closing_title")}</h2>
          {get("closing_text")
            .split(/\n\s*\n/)
            .map((p, i, all) => (
              <p key={i}>{i === all.length - 1 ? <strong>{p}</strong> : p}</p>
            ))}
          <p className={s.brand}>Vriksha Studios</p>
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
