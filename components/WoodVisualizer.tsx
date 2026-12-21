"use client";

import { useState } from "react";

const SWATCHES = [
  {
    id: "natural",
    name: "Natural Teak",
    tone: "linear-gradient(135deg, #A9713A 0%, #8B572A 50%, #9E6631 100%)",
    note: "Hand-rubbed oil finish that highlights raw timber grain.",
  },
  {
    id: "honey",
    name: "Honey Gloss",
    tone: "linear-gradient(135deg, #C98B3B 0%, #A96E24 55%, #BD8031 100%)",
    note: "Warm golden sheen suited for living rooms and pooja doors.",
  },
  {
    id: "walnut",
    name: "Dark Walnut",
    tone: "linear-gradient(135deg, #5A351E 0%, #3E2212 55%, #4E2C18 100%)",
    note: "Deep espresso tone that brings out carved relief shadows.",
  },
  {
    id: "antique",
    name: "Antique Matte",
    tone: "linear-gradient(135deg, #754E2E 0%, #58381E 55%, #6A4426 100%)",
    note: "Low-glare heritage patina inspired by classic temple woodwork.",
  },
] as const;

type Dimensions = { l?: number | null; w?: number | null; h?: number | null } | null;

export function WoodVisualizer({
  woodType,
  dimensions,
}: {
  woodType: string | null;
  dimensions: Dimensions;
}) {
  const [selected, setSelected] = useState<string>(SWATCHES[0].id);
  const active = SWATCHES.find((s) => s.id === selected) ?? SWATCHES[0];

  const l = dimensions?.l ?? null;
  const w = dimensions?.w ?? null;
  const h = dimensions?.h ?? null;
  const maxDim = Math.max(l ?? 0, w ?? 0, h ?? 0);

  return (
    <div className="card warm stack" style={{ gap: 14 }}>
      <div className="stack" style={{ gap: 4 }}>
        <span className="eyebrow">Wood &amp; Finish Preview</span>
        <p className="small muted" style={{ margin: 0 }}>
          {woodType ? `Crafted in ${woodType}. ` : ""}
          Preview available polish tones for custom orders:
        </p>
      </div>

      <div className="row" style={{ gap: 10, flexWrap: "wrap" }}>
        {SWATCHES.map((s) => {
          const isSelected = s.id === active.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelected(s.id)}
              aria-pressed={isSelected}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 12px",
                borderRadius: 999,
                border: isSelected ? "2px solid var(--brown)" : "1px solid var(--line)",
                background: "var(--surface)",
                cursor: "pointer",
                fontSize: "0.85rem",
                fontWeight: isSelected ? 700 : 500,
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  background: s.tone,
                  border: "1px solid rgba(0,0,0,0.18)",
                }}
              />
              {s.name}
            </button>
          );
        })}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: 10,
          borderRadius: 10,
          background: "var(--surface)",
          border: "1px solid var(--line)",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            width: 44,
            height: 44,
            borderRadius: 8,
            flexShrink: 0,
            background: active.tone,
            border: "1px solid rgba(0,0,0,0.15)",
          }}
        />
        <div className="stack" style={{ gap: 2 }}>
          <strong style={{ fontSize: "0.92rem" }}>{active.name}</strong>
          <span className="small muted">{active.note}</span>
        </div>
      </div>

      {maxDim > 0 && (
        <div className="stack" style={{ gap: 6, paddingTop: 4 }}>
          <span className="small" style={{ fontWeight: 600 }}>
            Size proportions (mm)
          </span>
          {[
            { label: "Length", val: l },
            { label: "Width", val: w },
            { label: "Height", val: h },
          ]
            .filter((d) => (d.val ?? 0) > 0)
            .map((d) => {
              const pct = Math.max(12, Math.round(((d.val ?? 0) / maxDim) * 100));
              return (
                <div key={d.label} className="stack" style={{ gap: 2 }}>
                  <div className="row between">
                    <span className="small muted">{d.label}</span>
                    <span className="small" style={{ fontWeight: 600 }}>
                      {d.val} mm ({((d.val ?? 0) / 304.8).toFixed(1)} ft)
                    </span>
                  </div>
                  <div style={{ height: 7, borderRadius: 99, background: "var(--line)", overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: "var(--gold)", borderRadius: 99 }} />
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
