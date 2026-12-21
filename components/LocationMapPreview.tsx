"use client";

import { T } from "@/components/T";
import { useState } from "react";
import type { PublicLocation } from "@/lib/api";

function osmEmbedUrl(lat: number, lon: number): string {
  const d = 0.012;
  const bbox = `${(lon - d).toFixed(5)},${(lat - d).toFixed(5)},${(lon + d).toFixed(5)},${(lat + d).toFixed(5)}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat},${lon}`;
}

function googleMapsUrl(lat: number, lon: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lon}`)}`;
}

export function LocationMapPreview({ locations }: { locations: PublicLocation[] }) {
  const [selected, setSelected] = useState(0);
  if (!locations.length) return null;

  const active = locations[selected] ?? locations[0];

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="stack" style={{ gap: 4 }}>
        <h2><T k="Our locations" /></h2>
        <p className="small muted"><T k="Select a showroom or workshop to preview it on the map." /></p>
      </div>

      <div className="locations-list" role="tablist" aria-label="Store and workshop locations">
        {locations.map((loc, i) => (
          <button
            key={`${loc.name}-${i}`}
            type="button"
            role="tab"
            aria-selected={i === selected}
            className={`location-pill${i === selected ? " active" : ""}`}
            onClick={() => setSelected(i)}
          >
            <span className="chip">{loc.kind === "shop" ? <T k="Showroom" /> : <T k="Workshop" />}</span>
            <strong>{loc.name}</strong>
            {loc.state && <span className="small muted">{loc.state}</span>}
          </button>
        ))}
      </div>

      <div className="card stack" style={{ gap: 12, padding: 14 }}>
        <div className="row between">
          <div className="stack" style={{ gap: 2 }}>
            <strong>{active.name}</strong>
            {active.state && <span className="small muted">{active.state}</span>}
          </div>
          <a
            href={googleMapsUrl(active.latitude, active.longitude)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn outline"
          >
            <T k="Open in Google Maps" />
          </a>
        </div>
        <div className="map-frame">
          <iframe
            title={`Map of ${active.name}`}
            src={osmEmbedUrl(active.latitude, active.longitude)}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
