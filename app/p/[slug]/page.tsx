import { T } from "@/components/T";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicPage } from "@/lib/api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublicPage(slug);
  if (!page) return { title: "Page not found" };
  return {
    title: page.title,
    description: page.subtitle || undefined,
  };
}

export default async function CustomCmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPublicPage(slug);
  if (!page || !page.published) notFound();

  const paragraphs = (page.body || "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <section className="section warm" style={{ paddingBottom: 40 }}>
        <div className="wrap stack">
          <span className="eyebrow">
            <T k="Vriksha Studios" />
          </span>
          <h1>{page.title}</h1>
          {page.subtitle && (
            <p className="lead muted" style={{ maxWidth: "60ch" }}>
              {page.subtitle}
            </p>
          )}
        </div>
      </section>
      <section className="section">
        <div className="wrap stack" style={{ maxWidth: "72ch", gap: 18 }}>
          {paragraphs.length > 0 ? (
            paragraphs.map((p, i) => (
              <p key={i} style={{ whiteSpace: "pre-line", margin: 0 }}>
                {p}
              </p>
            ))
          ) : (
            <p className="muted">
              <T k="Details coming soon." />
            </p>
          )}
        </div>
      </section>
    </>
  );
}
