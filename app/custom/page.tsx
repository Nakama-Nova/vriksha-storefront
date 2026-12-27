import { T } from "@/components/T";
import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { SketchVisualizer } from "@/components/SketchVisualizer";
import { WoodEstimator } from "@/components/WoodEstimator";
import { getFormFields, getTexts } from "@/lib/api";
import { getSite } from "@/lib/settings";
import { say, stepLines } from "@/lib/words";

export const metadata: Metadata = {
  title: "Custom orders",
  description: "Tell us what to build. Custom wood furniture and carvings, quoted before you pay anything.",
};

const STEPS = [
  "Send your enquiry: Photos, size and wood. Rough ideas are fine.",
  "We quote: A price and timeline on WhatsApp, usually after a short call.",
  "Approve and pay an advance: Pay the advance by UPI to start work.",
  "We craft and deliver: You get updates as it moves through the workshop.",
].join("\n");

/** One short piece of text from the address (?piece=...), or empty. Anything else is ignored. */
function textFrom(value: string | string[] | undefined, max: number): string {
  return (typeof value === "string" ? value : "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
}

// The address is read here, on the server, and handed to the form (as the tracking page does). Reading it inside the
// form with useSearchParams left this page stuck on "Loading..." when it was built on a first visit.
export default async function CustomPage(props: PageProps<"/custom">) {
  const q = await props.searchParams;
  const [{ shop, whatsapp }, texts, formFields] = await Promise.all([getSite(), getTexts(), getFormFields()]);
  const start = { piece: textFrom(q.piece, 150), finish: textFrom(q.finish, 100), wood: textFrom(q.wood, 100), size: textFrom(q.size, 100) };
  return (
    <>
      <section className="section warm" style={{ paddingBottom: 40 }}>
        <div className="wrap stack">
          <span className="eyebrow"><T k="Custom orders" /></span>
          <h1><T k={say(texts, "custom.title", "Tell us what to build")} /></h1>
          <p className="muted" style={{ maxWidth: "60ch" }}>
            <T k={say(texts, "custom.intro", "Share your idea and a few details. We will send a quote on WhatsApp. You pay an advance only after you approve it.")} />
          </p>
        </div>
      </section>
      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="wrap stack" style={{ maxWidth: 820, gap: 20 }}>
          <div className="stack" style={{ gap: 10 }}>
            <strong className="small muted"><T k="Quick-start templates (tap to pre-fill your enquiry):" /></strong>
            <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
              {[
                { label: "Pooja Mandap", piece: "Custom Pooja Mandap with carved pillars", wood: "Burma Teak", size: "4 × 2 × 6 ft", finish: "Natural matte polish" },
                { label: "Handmade Bed + CNC Headboard", piece: "King-size handmade wooden bed with CNC-carved headboard motif", wood: "Reclaimed Burma Teak", size: "6 × 6.5 ft", finish: "Satin teak finish" },
                { label: "Carved Main Door Frame", piece: "Traditional carved main entrance door & frame", wood: "Burma Teak", size: "7 × 3.5 ft", finish: "Rich walnut polish" },
                { label: "Solid Timber Dining Table", piece: "6-seater solid wood dining table", wood: "Teak", size: "6 × 3 × 2.5 ft", finish: "Natural oil finish" },
              ].map((tpl) => (
                <a
                  key={tpl.label}
                  href={`/custom?piece=${encodeURIComponent(tpl.piece)}&wood=${encodeURIComponent(tpl.wood)}&size=${encodeURIComponent(tpl.size)}&finish=${encodeURIComponent(tpl.finish)}#enquiry`}
                  className="chip"
                >
                  <T k={tpl.label} />
                </a>
              ))}
            </div>
          </div>
          <WoodEstimator />
          <SketchVisualizer />
        </div>
      </section>
      <section className="section" id="enquiry">
        <div className="wrap two-col form-cols">
          <EnquiryForm start={start} whatsapp={whatsapp} canCall={!!shop.phone} extraFields={formFields} />
          <aside className="card warm stack" aria-label="How it works">
            <h2 style={{ fontSize: "1.8rem" }}><T k="How it works" /></h2>
            <ol className="steps">
              {stepLines(say(texts, "custom.steps", STEPS)).map(([t, d], i) => (
                <li key={t}>
                  <span className="num">{i + 1}</span>
                  <span>
                    <strong><T k={t} /></strong>
                    <br />
                    <span className="muted small"><T k={d} /></span>
                  </span>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </section>
    </>
  );
}
