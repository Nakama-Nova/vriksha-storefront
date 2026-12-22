"use client";

import { useEffect, useState } from "react";
import { whatsappUrl } from "@/lib/config";

type StatusPayload = {
  active_tier: "blue-aws" | "green-vercel";
  aws_reachable: boolean;
  overnight_window_ist: boolean;
  message: string;
};

export function OvernightNotice({ whatsapp }: { whatsapp: string }) {
  const [status, setStatus] = useState<StatusPayload | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: StatusPayload | null) => {
        if (active && data && !data.aws_reachable) {
          setStatus(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!status || status.aws_reachable) return null;

  const wa = whatsappUrl("Hello Vriksha Studios, I'm browsing during overnight hours and would like to enquire about a piece.", whatsapp);

  return (
    <div
      role="status"
      style={{
        background: "#1f2937",
        color: "#f9fafb",
        fontSize: "0.84rem",
        padding: "8px 16px",
        textAlign: "center",
        borderBottom: "1px solid rgba(255,255,255,0.12)",
      }}
    >
      <span>
        <strong>Vercel Mirror Active:</strong>{" "}
        {status.overnight_window_ist
          ? "Our live workshop server rests 11 PM – 5 AM IST. You can still browse all pieces & estimate quotes."
          : "Our live workshop server is temporarily unreachable. Browsing remains available."}
      </span>
      {wa && (
        <>
          {" · "}
          <a href={wa} target="_blank" rel="noopener noreferrer" style={{ color: "#facc15", fontWeight: 600, textDecoration: "underline" }}>
            Message on WhatsApp
          </a>
        </>
      )}
    </div>
  );
}
