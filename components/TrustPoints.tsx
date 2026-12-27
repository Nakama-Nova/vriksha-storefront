import { T } from "@/components/T";
import { getSite } from "@/lib/settings";

// Reasons to feel safe buying here. The owner can reword them in the staff app; these are the usual words.
// Every line should be something the shop's own policy pages promise (see /delivery, /terms, /refunds).
const POINTS = [
  {
    title: "Crafted in our own workshop",
    text: "Seasoned solid timber, handmade joinery, and precision tooling—with CNC-carved designs clearly noted.",
    icon: "M3 21V10l9-6 9 6v11M9 21v-6h6v6",
  },
  {
    title: "Zero charge at booking",
    text: "We call to confirm every detail first. Pay via UPI or cash on delivery for ready pieces.",
    icon: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  },
  {
    title: "White-glove home delivery",
    text: "Our own team brings each piece to your doorstep and places it in your room.",
    icon: "M2 6h11v9H2zM13 9h4l3 3v3h-7M6 18.5a1.5 1.5 0 1 0 0-.01M16 18.5a1.5 1.5 0 1 0 0-.01",
  },
  {
    title: "Standing behind every grain",
    text: "",
    icon: "M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6zM8.5 12l2.5 2.5L16 9.5",
  },
] as const;

/** `bar` is a row for the home page; `list` is a compact stack; `icons` is titles only, side by side under the price. */
export async function TrustPoints({ variant = "bar", only }: { variant?: "bar" | "list" | "icons"; only?: number[] }) {
  const { policy, trustPoints } = await getSite();
  const points = POINTS.map((p, i) => ({ ...p, text: p.text || "Tell us within {hours} hours of delivery if anything is wrong, and we will fix it.", ...trustPoints?.[i] }));
  const shown = only ? points.filter((_, i) => only.includes(i)) : points;
  return (
    <ul className={`trust trust-${variant}`}>
      {shown.map((p) => (
        <li key={p.title}>
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={p.icon} />
          </svg>
          <span>
            <strong><T k={p.title} /></strong>
            {variant !== "icons" && <span className="muted small"><T k={p.text} v={{ hours: policy.reportWithinHours }} /></span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
