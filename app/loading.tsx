import { T } from "@/components/T";
export default function Loading() {
  return (
    <section className="section" aria-busy="true">
      <div className="wrap">
        <p className="muted" role="status"><T k="Loading…" /></p>
      </div>
    </section>
  );
}
