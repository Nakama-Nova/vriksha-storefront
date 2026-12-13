"use client";

import { T } from "@/components/T";
import Link from "next/link";
import { isOvernight, OVERNIGHT_NOTICE } from "@/lib/hours";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="section">
      <div className="wrap stack" style={{ alignItems: "flex-start" }}>
        {isOvernight() ? (
          <>
            <h1><T k="The shop is resting" /></h1>
            <p className="muted">{OVERNIGHT_NOTICE}</p>
          </>
        ) : (
          <>
            <h1><T k="Something went wrong" /></h1>
            <p className="muted"><T k="Please try again. If it keeps happening, call or message us and we will help." /></p>
          </>
        )}
        <div className="row">
          <button type="button" className="btn primary" onClick={reset}><T k="Try again" /></button>
          <Link href="/" className="btn outline"><T k="Go home" /></Link>
        </div>
      </div>
    </section>
  );
}
