"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useT } from "@/lib/prefs";

const TAGLINES = [
  {
    text: "Preserving Heritage Through Wood Arts & Crafts",
    pill: "Since 1983",
    href: "/about",
  },
  {
    text: "Traditional Wood Carvings · Architectural Wooden Structures",
    pill: "Wood Carvings",
    href: "/shop?type=sculpture",
  },
  {
    text: "Seasoned Solid Timber · Custom Handcrafted Furniture",
    pill: "Timber & Furniture",
    href: "/shop?type=furniture",
  },
  {
    text: "Reclaimed Burma Teak (Demolition Timber) · Modern Functional Art",
    pill: "Reclaimed Burma Teak",
    href: "/shop?wood=Burma%20Teak",
  },
] as const;

export function TaglineRotator({ customPrimary }: { customPrimary?: string }) {
  const t = useT();
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((i) => (i + 1) % TAGLINES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const current = TAGLINES[idx];
  const display = idx === 0 && customPrimary ? customPrimary : current.text;

  return (
    <div className="tagline-rotator stack" style={{ gap: 8 }}>
      <span className="eyebrow tagline-active" key={idx}>
        {t(display)}
      </span>
      <div className="tagline-pills" role="group" aria-label={t("Our specialties")}>
        {TAGLINES.map((item, i) => (
          <Link
            key={item.pill}
            href={item.href}
            className={`tagline-pill${i === idx ? " active" : ""}`}
            onMouseEnter={() => setIdx(i)}
            onFocus={() => setIdx(i)}
          >
            {t(item.pill)}
          </Link>
        ))}
      </div>
    </div>
  );
}
