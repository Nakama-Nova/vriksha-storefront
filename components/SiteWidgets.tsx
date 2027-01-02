"use client";

import { useEffect, useState } from "react";
import { getVisitors, type PublicVisitors } from "@/lib/api";

export function SiteWidgets({
  showClock,
  showVisitors,
}: {
  showClock: boolean;
  showVisitors: boolean;
}) {
  const [clock, setClock] = useState("");
  const [visitors, setVisitors] = useState<PublicVisitors | null>(null);

  useEffect(() => {
    if (!showClock) return;
    const fmt = () =>
      new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date());
    const init = setTimeout(() => setClock(fmt()), 0);
    const id = setInterval(() => setClock(fmt()), 30_000);
    return () => {
      clearTimeout(init);
      clearInterval(id);
    };
  }, [showClock]);

  useEffect(() => {
    if (!showVisitors) return;
    let active = true;
    getVisitors().then((v) => {
      if (active && v) setVisitors(v);
    });
    return () => {
      active = false;
    };
  }, [showVisitors]);

  if (!showClock && !showVisitors) return null;

  return (
    <div className="row small muted" style={{ gap: 12, flexWrap: "wrap" }}>
      {showClock && clock && <span>IST {clock}</span>}
      {showVisitors && visitors && (
        <span>
          Visitors: {visitors.today} today · {visitors.total.toLocaleString("en-IN")} total
        </span>
      )}
    </div>
  );
}
