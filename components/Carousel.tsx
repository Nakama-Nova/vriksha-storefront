"use client";

import Image from "next/image";
import { useRef, useState } from "react";

// public/gallery/<file>-<finish>.webp. "cutout" is our own photo; every other finish is an AI preview.
// Each finish: [file suffix, button label, width, height]
type Finish = [string, string, number, number];
const SLIDES: { file: string; name: string; finishes: Finish[] }[] = [
  {
    file: "radha-krishna",
    name: "Radha and Krishna in dance",
    finishes: [["cutout", "As carved", 2080, 3913], ["polished", "Polished", 1187, 2207]],
  },
  {
    file: "gaja-lakshmi",
    name: "Gaja Lakshmi panel",
    finishes: [["cutout", "As carved", 3479, 1881], ["painted", "Painted", 2284, 1186], ["dark", "Dark", 2212, 1122]],
  },
  {
    file: "ganesha",
    name: "Ganesha",
    finishes: [["cutout", "As carved", 1703, 3484], ["painted", "Painted", 1032, 2110], ["dark", "Dark", 996, 2038]],
  },
  {
    file: "yali",
    name: "Yali",
    finishes: [["cutout", "As carved", 1126, 3607], ["painted", "Painted", 653, 2111], ["dark", "Dark", 660, 2119]],
  },
  {
    file: "horse-bracket",
    name: "Horse and rider bracket",
    finishes: [["cutout", "As carved", 1593, 3432], ["painted", "Painted", 943, 2014], ["dark", "Dark", 939, 2010]],
  },
];

/** Swipe or use the arrows: the browser's own scroll snapping does the work. */
export function Carousel() {
  const track = useRef<HTMLUListElement>(null);
  const [chosen, setChosen] = useState<Record<string, number>>({});
  const move = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * (el.firstElementChild as HTMLElement).offsetWidth });
  };

  return (
    <section className="section showcase" aria-labelledby="gallery">
      <div className="wrap stack" style={{ gap: 28 }}>
        <div className="row between">
          <div className="stack" style={{ gap: 6 }}>
            <span className="eyebrow">From our workshop</span>
            <h2 id="gallery">Carved by hand</h2>
          </div>
          <div className="row">
            <button type="button" className="btn outline" onClick={() => move(-1)} aria-label="Previous carving">
              ←
            </button>
            <button type="button" className="btn outline" onClick={() => move(1)} aria-label="Next carving">
              →
            </button>
          </div>
        </div>
        <ul ref={track} className="carousel" tabIndex={0} aria-label="Carvings and their finishes">
          {SLIDES.map(({ file, name, finishes }) => {
            const i = chosen[file] ?? 0;
            const [suffix, label, width, height] = finishes[i];
            return (
              <li key={file}>
                <figure>
                  <Image
                    key={suffix}
                    className={`finish-${suffix}`}
                    src={`/gallery/${file}-${suffix}.webp`}
                    alt={i ? `${name}, ${label.toLowerCase()} finish preview` : name}
                    width={width}
                    height={height}
                    sizes="(max-width: 640px) 80vw, 640px"
                  />
                  <figcaption>{name}</figcaption>
                </figure>
                <div className="finishes" role="group" aria-label={`Finish for ${name}`}>
                  {finishes.map(([s, l], n) => (
                    <button key={s} type="button" aria-pressed={n === i} onClick={() => setChosen({ ...chosen, [file]: n })}>
                      {l}
                    </button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="small showcase-note">&quot;As carved&quot; is a photo of the piece. Other finishes are AI-generated previews; the finished piece may differ.</p>
      </div>
    </section>
  );
}
