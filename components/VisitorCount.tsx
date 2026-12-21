"use client";

import { T } from "@/components/T";
import { useEffect, useState } from "react";
import { getVisitors, type PublicVisitors } from "@/lib/api";

const NUM = new Intl.NumberFormat("en-IN");

export function VisitorCount({ initial }: { initial: PublicVisitors | null }) {
  const [counts, setCounts] = useState<PublicVisitors | null>(initial);

  useEffect(() => {
    // Refresh shortly after mount so the current page view is included.
    const t = setTimeout(() => {
      getVisitors(true).then((v) => {
        if (v) setCounts(v);
      });
    }, 800);
    return () => clearTimeout(t);
  }, []);

  if (!counts) return null;
  return (
    <span className="footer-visitors">
      <T k="Visitors:" /> <strong>{NUM.format(counts.total_visitors)}</strong> · <T k="Today:" />{" "}
      <strong>{NUM.format(counts.today_visitors)}</strong>
    </span>
  );
}
