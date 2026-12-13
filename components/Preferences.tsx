"use client";

import { setLang, setTextSize, useLang, useT, useTextSize, type TextSize } from "@/lib/prefs";
import { LANGS, type Lang } from "@/lib/i18n";

const SIZES: [TextSize, string][] = [
  ["normal", "Normal text"],
  ["large", "Large text"],
  ["xlarge", "Largest text"],
];

/** The bar at the very top of every page: text size first, then language. */
export function Preferences() {
  const t = useT();
  const lang = useLang();
  const size = useTextSize();
  return (
    <div className="prefs">
      <div className="wrap">
        <div className="text-sizes" role="group" aria-label={t("Text size")}>
          <span aria-hidden="true">{t("Text size")}</span>
          {SIZES.map(([key, label]) => (
            <button key={key} type="button" className={`size-${key}`} aria-pressed={size === key} aria-label={t(label)} title={t(label)} onClick={() => setTextSize(key)}>
              A
            </button>
          ))}
        </div>
        <select className="lang-select" aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
          {LANGS.map(([code, name]) => (
            <option key={code} value={code} lang={code}>
              {name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
