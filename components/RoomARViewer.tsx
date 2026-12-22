"use client";

import { useEffect, useRef, useState } from "react";

type Dimensions = { l?: number | null; w?: number | null; h?: number | null } | null;

export function RoomARViewer({
  name,
  imageUrl,
  dimensions,
  modelUrl,
}: {
  name: string;
  imageUrl?: string | null;
  dimensions: Dimensions;
  modelUrl?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [scale, setScale] = useState(1);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function startCamera() {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera preview is not supported in this browser. Using room backdrop instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraOn(true);
    } catch {
      setCameraError("Camera permission declined or unavailable. Showing room scale preview.");
    }
  }

  function closeModal() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
    setOpen(false);
  }

  const l = dimensions?.l;
  const w = dimensions?.w;
  const h = dimensions?.h;
  const sizeText = [l && `L ${l}mm`, w && `W ${w}mm`, h && `H ${h}mm`].filter(Boolean).join(" × ");

  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="btn outline" onClick={() => setOpen(true)}>
          View in your room (AR)
        </button>
        {modelUrl && (
          <a href={modelUrl} rel="ar" className="btn outline">
            Open 3D AR Model
          </a>
        )}
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`AR Room Preview for ${name}`}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 90,
            background: "rgba(18, 12, 8, 0.85)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div className="card stack" style={{ width: "100%", maxWidth: 640, gap: 14, background: "var(--surface)" }}>
            <div className="row between">
              <div className="stack" style={{ gap: 2 }}>
                <strong style={{ fontSize: "1.15rem" }}>AR Room Preview · {name}</strong>
                {sizeText && <span className="small muted">True dimensions: {sizeText}</span>}
              </div>
              <button type="button" className="btn outline" onClick={closeModal}>
                Close ✕
              </button>
            </div>

            <div
              style={{
                position: "relative",
                height: 320,
                borderRadius: 12,
                overflow: "hidden",
                background: "linear-gradient(180deg, #ede5d8 0%, #d8cbb8 62%, #b8a388 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: cameraOn ? "block" : "none",
                }}
              />
              {imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={imageUrl}
                  alt={name}
                  style={{
                    position: "relative",
                    zIndex: 2,
                    maxHeight: "76%",
                    maxWidth: "76%",
                    objectFit: "contain",
                    transform: `scale(${scale})`,
                    transition: "transform 150ms ease",
                    filter: "drop-shadow(0 18px 24px rgba(0,0,0,0.45))",
                  }}
                />
              ) : (
                <div
                  style={{
                    position: "relative",
                    zIndex: 2,
                    padding: "24px 32px",
                    borderRadius: 10,
                    background: "rgba(90, 42, 6, 0.85)",
                    color: "#fff",
                    transform: `scale(${scale})`,
                  }}
                >
                  {name}
                </div>
              )}
            </div>

            <div className="row between" style={{ gap: 12, flexWrap: "wrap" }}>
              <label className="row" style={{ gap: 8, flex: 1 }}>
                <span className="small">Scale</span>
                <input
                  type="range"
                  min={0.5}
                  max={1.5}
                  step={0.05}
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  style={{ flex: 1 }}
                />
                <span className="small">{Math.round(scale * 100)}%</span>
              </label>
              {!cameraOn && (
                <button type="button" className="btn primary" onClick={startCamera}>
                  Turn on Room Camera
                </button>
              )}
            </div>
            {cameraError && <p className="small muted" style={{ margin: 0 }}>{cameraError}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
