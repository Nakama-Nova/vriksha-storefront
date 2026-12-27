import { ImageResponse } from "next/og";
import { getProduct } from "@/lib/api";
import { rupees } from "@/lib/format";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProduct(slug);

  const title = p?.name ?? "Vriksha Studios";
  const subtitle = p ? [p.wood_type, p.category].filter(Boolean).join(" · ") : "Handcrafted Solid-Wood Furniture & Temple Art";
  const price = p ? rupees(p.price) : "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #fbf6ec 0%, #f1e3c8 100%)",
          color: "#3a1b04",
          fontFamily: "Georgia, serif",
          border: "12px solid #5a2a06",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: 2, color: "#5a2a06" }}>
            VRIKSHA STUDIOS
          </span>
          <span style={{ fontSize: 22, color: "#8a5d00", fontFamily: "sans-serif" }}>
            Handcrafted in Solid Wood
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>{title}</div>
          {subtitle && (
            <div style={{ fontSize: 30, color: "#7a5a3c", fontFamily: "sans-serif" }}>{subtitle}</div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "2px solid #d6c29f", paddingTop: 24 }}>
          <span style={{ fontSize: 44, fontWeight: 700, color: "#5a2a06", fontFamily: "sans-serif" }}>
            {price}
          </span>
          <span style={{ fontSize: 24, color: "#2f7d4f", fontFamily: "sans-serif", fontWeight: 600 }}>
            {p?.made_to_order ? "Made to order · Delivered by our team" : "0% booking charge until we call"}
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
