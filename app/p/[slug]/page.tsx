import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { T } from "@/components/T";
import { getPublicPage } from "@/lib/api";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublicPage(slug);
  if (!page) return { title: "Page not found" };
  return {
    title: page.title,
    description: page.subtitle || undefined,
  };
}

export default async function CustomCmsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPublicPage(slug);
  if (!page) notFound();

  const paragraphs = page.body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <section className="section warm" style={{ paddingBottom: 36 }}>
        <div className="wrap stack" style={{ maxWidth: 820 }}>
          <h1>{page.title}</h1>
          {page.subtitle && <p className="lead muted">{page.subtitle}</p>}
        </div>
      </section>
      <section className="section">
        <div className="wrap stack" style={{ maxWidth: 820, gap: 18 }}>
          {paragraphs.map((para, idx) => (
            <p key={idx} style={{ whiteSpace: "pre-line", lineHeight: 1.75 }}>
              {para}
            </p>
          ))}
          <div className="row" style={{ paddingTop: 12 }}>
            <Link href="/shop" className="btn primary">
              <T k="Browse the collection" />
            </Link>
            <Link href="/custom" className="btn outline">
              <T k="Request a custom piece" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
