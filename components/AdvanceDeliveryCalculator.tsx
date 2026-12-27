"use client";

import { useState } from "react";
import { rupees } from "@/lib/format";
import { useT } from "@/lib/prefs";

export function AdvanceDeliveryCalculator({
  price,
  madeToOrder,
  leadTimeDays,
}: {
  price: number | string;
  madeToOrder: boolean;
  leadTimeDays?: number | null;
}) {
  const t = useT();
  const [now] = useState(() => Date.now());
  const numPrice = Number(price) || 0;
  const advance = Math.round(numPrice * 0.3);
  const balance = Math.max(0, numPrice - advance);

  const daysMin = madeToOrder ? Math.max(7, leadTimeDays || 21) : 3;
  const daysMax = daysMin + (madeToOrder ? 7 : 4);
  const fmtDate = (offset: number) => {
    const d = new Date(now + offset * 86400000);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  return (
    <div className="calc-card stack" style={{ gap: 8 }}>
      <div className="row between">
        <strong className="small">{t("Payment & delivery breakdown")}</strong>
        <span className="chip ok">{t("0% booking charge today")}</span>
      </div>
      <div className="calc-grid">
        <div>
          <span className="small muted">{madeToOrder ? t("30% workshop advance (after call)") : t("Pay on delivery / UPI")}</span>
          <div className="price">{rupees(madeToOrder ? advance : numPrice)}</div>
        </div>
        {madeToOrder && (
          <div>
            <span className="small muted">{t("70% balance on delivery")}</span>
            <div className="price">{rupees(balance)}</div>
          </div>
        )}
        <div>
          <span className="small muted">{t("Estimated delivery")}</span>
          <div className="small" style={{ fontWeight: 600 }}>
            {fmtDate(daysMin)} – {fmtDate(daysMax)}
          </div>
        </div>
      </div>
    </div>
  );
}
