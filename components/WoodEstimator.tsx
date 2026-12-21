"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { rupees } from "@/lib/format";

const PIECES = [
  { id: "dining", name: "Dining Table", base: 28000, days: 18, defaultSize: "1800 × 900 × 750 mm" },
  { id: "door", name: "Temple / Main Door", base: 34000, days: 22, defaultSize: "2100 × 900 × 45 mm" },
  { id: "mandapam", name: "Pooja Mandapam", base: 24000, days: 16, defaultSize: "1200 × 600 × 1500 mm" },
  { id: "sofa", name: "Solid Wood Sofa", base: 32000, days: 20, defaultSize: "1950 × 800 × 820 mm" },
  { id: "panel", name: "Carved Wall Panel", base: 14000, days: 12, defaultSize: "900 × 600 × 50 mm" },
  { id: "bed", name: "King / Queen Bed", base: 38000, days: 22, defaultSize: "2050 × 1850 × 1050 mm" },
] as const;

const WOODS = [
  { id: "burma-teak", name: "Burma Teak", mult: 1.45, color: "#8C5828" },
  { id: "indian-teak", name: "Indian Teak", mult: 1.15, color: "#A26A33" },
  { id: "sal", name: "Sal Wood", mult: 0.95, color: "#7B4B2A" },
  { id: "rosewood", name: "Rosewood", mult: 1.55, color: "#4D2618" },
] as const;

const CARVINGS = [
  { id: "minimal", name: "Clean / Minimal", mult: 1.0, extraDays: 0 },
  { id: "border", name: "Border Motifs", mult: 1.2, extraDays: 4 },
  { id: "temple", name: "Full Temple Relief", mult: 1.55, extraDays: 10 },
] as const;

const FINISHES = [
  { id: "Natural Matte", label: "Natural Matte" },
  { id: "Honey Gloss", label: "Honey Gloss" },
  { id: "Dark Walnut", label: "Dark Walnut" },
  { id: "Antique Stain", label: "Antique Stain" },
] as const;

const SIZES = [
  { id: "compact", label: "Compact (0.85×)", mult: 0.85 },
  { id: "standard", label: "Standard (1×)", mult: 1.0 },
  { id: "grand", label: "Grand (1.3×)", mult: 1.3 },
] as const;

export function WoodEstimator() {
  const router = useRouter();
  const [pieceId, setPieceId] = useState<string>(PIECES[0].id);
  const [woodId, setWoodId] = useState<string>(WOODS[1].id);
  const [carvingId, setCarvingId] = useState<string>(CARVINGS[1].id);
  const [sizeId, setSizeId] = useState<string>(SIZES[1].id);
  const [finish, setFinish] = useState<string>(FINISHES[0].id);
  const [tradePartner, setTradePartner] = useState(false);

  const estimate = useMemo(() => {
    const piece = PIECES.find((p) => p.id === pieceId) ?? PIECES[0];
    const wood = WOODS.find((w) => w.id === woodId) ?? WOODS[1];
    const carving = CARVINGS.find((c) => c.id === carvingId) ?? CARVINGS[1];
    const size = SIZES.find((s) => s.id === sizeId) ?? SIZES[1];

    const tradeMult = tradePartner ? 0.88 : 1.0;
    const mid = piece.base * wood.mult * carving.mult * size.mult * tradeMult;
    const low = Math.round((mid * 0.9) / 500) * 500;
    const high = Math.round((mid * 1.12) / 500) * 500;
    const daysMin = piece.days + carving.extraDays;
    const daysMax = daysMin + 6;
    return { piece, wood, carving, size, low, high, daysMin, daysMax };
  }, [pieceId, woodId, carvingId, sizeId, tradePartner]);

  function applyToEnquiry() {
    const params = new URLSearchParams({
      piece: `${tradePartner ? "[TRADE / BULK] " : ""}${estimate.piece.name} (${estimate.carving.name})`,
      wood: estimate.wood.name,
      finish,
      size: `${estimate.size.label} · approx. ${estimate.piece.defaultSize}`,
    });
    router.push(`/custom?${params.toString()}#enquiry`);
  }

  return (
    <div className="card warm stack" style={{ gap: 16 }}>
      <div className="stack" style={{ gap: 4 }}>
        <span className="eyebrow">Instant Wood &amp; Price Estimator</span>
        <h2 style={{ fontSize: "1.6rem", margin: 0 }}>Estimate your custom piece</h2>
        <p className="small muted" style={{ margin: 0 }}>
          Pick your piece, timber, and carving detail for a quick ballpark before sending your enquiry.
        </p>
      </div>

      <div className="grid2">
        <div className="field">
          <label htmlFor="est-piece">Piece type</label>
          <select id="est-piece" className="input" value={pieceId} onChange={(e) => setPieceId(e.target.value)}>
            {PIECES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="est-wood">Wood species</label>
          <select id="est-wood" className="input" value={woodId} onChange={(e) => setWoodId(e.target.value)}>
            {WOODS.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="est-carving">Carving detail</label>
          <select id="est-carving" className="input" value={carvingId} onChange={(e) => setCarvingId(e.target.value)}>
            {CARVINGS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="est-size">Scale / size</label>
          <select id="est-size" className="input" value={sizeId} onChange={(e) => setSizeId(e.target.value)}>
            {SIZES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="stack" style={{ gap: 6 }}>
        <span className="small" style={{ fontWeight: 600 }}>
          Finish &amp; polish
        </span>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          {FINISHES.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`chip ${finish === f.id ? "ok" : ""}`}
              onClick={() => setFinish(f.id)}
              style={{ cursor: "pointer" }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <label className="row" style={{ gap: 8, cursor: "pointer", alignItems: "center" }}>
        <input type="checkbox" checked={tradePartner} onChange={(e) => setTradePartner(e.target.checked)} />
        <span className="small">
          <strong>Trade / Architect / Temple Trust</strong> (applies ~12% bulk &amp; trade estimate)
        </span>
      </label>

      <div
        className="card stack"
        style={{
          gap: 6,
          background: "var(--surface)",
          border: "1px solid var(--line)",
          padding: 16,
        }}
      >
        <div className="row between" style={{ alignItems: "baseline" }}>
          <span className="small muted">Estimated workshop price</span>
          <strong style={{ fontSize: "1.35rem", color: "var(--brown)" }}>
            {rupees(estimate.low)} – {rupees(estimate.high)}
          </strong>
        </div>
        <div className="row between">
          <span className="small muted">Estimated crafting time</span>
          <span className="small" style={{ fontWeight: 600 }}>
            {estimate.daysMin} – {estimate.daysMax} days
          </span>
        </div>
      </div>

      <button type="button" className="btn primary" onClick={applyToEnquiry}>
        Use these details in my enquiry ↓
      </button>
    </div>
  );
}
