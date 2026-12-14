import { T } from "@/components/T";
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap stack" style={{ alignItems: "flex-start" }}>
        <h1><T k="We could not find that page" /></h1>
        <p className="muted"><T k="The piece may have been sold or taken down." /></p>
        <Link href="/shop" className="btn primary"><T k="Browse the shop" /></Link>
      </div>
    </section>
  );
}
