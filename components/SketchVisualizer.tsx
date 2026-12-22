"use client";

import { useState, type ChangeEvent } from "react";

const TIMBER_TONES = [
  { id: "Burma Teak", label: "Burma Teak", overlay: "rgba(140, 88, 40, 0.32)", border: "#8C5828" },
  { id: "Indian Teak", label: "Indian Teak", overlay: "rgba(162, 106, 51, 0.28)", border: "#A26A33" },
  { id: "Rosewood", label: "Rosewood", overlay: "rgba(77, 38, 24, 0.42)", border: "#4D2618" },
  { id: "Antique Matte", label: "Antique Matte", overlay: "rgba(88, 56, 30, 0.36)", border: "#58381E" },
] as const;

export function SketchVisualizer() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [tone, setTone] = useState<(typeof TIMBER_TONES)[number]>(TIMBER_TONES[0]);
  const [carvingBoost, setCarvingBoost] = useState(true);

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="card warm stack" style={{ gap: 14 }}>
      <div className="stack" style={{ gap: 4 }}>
        <span className="eyebrow">Sketch-to-Timber Concept Studio</span>
        <h2 style={{ fontSize: "1.45rem", margin: 0 }}>Preview your sketch in solid wood</h2>
        <p className="small muted" style={{ margin: 0 }}>
          Upload a pencil sketch or inspiration photo to see how it frames up in Burma Teak, Rosewood, or Antique finish.
        </p>
      </div>

      <div className="row" style={{ gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <input type="file" accept="image/jpeg,image/png,image/webp" className="input" onChange={onFile} style={{ flex: 1 }} />
        <label className="row" style={{ gap: 6, cursor: "pointer" }}>
          <input type="checkbox" checked={carvingBoost} onChange={(e) => setCarvingBoost(e.target.checked)} />
          <span className="small">Deep carving relief contrast</span>
        </label>
      </div>

      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        {TIMBER_TONES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`chip ${tone.id === t.id ? "ok" : ""}`}
            onClick={() => setTone(t)}
            style={{ cursor: "pointer" }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {previewUrl && (
        <div
          style={{
            position: "relative",
            borderRadius: 12,
            overflow: "hidden",
            border: `6px solid ${tone.border}`,
            background: "#f8f3eb",
            maxHeight: 320,
            display: "flex",
            justifyContent: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Sketch wood concept preview"
            style={{
              maxHeight: 300,
              objectFit: "contain",
              filter: carvingBoost ? "sepia(0.55) contrast(1.25) saturate(1.15)" : "sepia(0.35)",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background: tone.overlay,
              mixBlendMode: "multiply",
              pointerEvents: "none",
            }}
          />
          <span
            style={{
              position: "absolute",
              bottom: 10,
              right: 10,
              background: "rgba(255,255,255,0.92)",
              padding: "4px 10px",
              borderRadius: 999,
              fontSize: "0.78rem",
              fontWeight: 700,
              color: "var(--brown)",
            }}
          >
            {tone.label} Concept
          </span>
        </div>
      )}
    </div>
  );
}
