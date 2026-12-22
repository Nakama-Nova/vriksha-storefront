"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const VOICE_LANGS = [
  { code: "en-IN", label: "English" },
  { code: "te-IN", label: "తెలుగు" },
  { code: "ta-IN", label: "தமிழ்" },
  { code: "kn-IN", label: "ಕನ್ನಡ" },
  { code: "hi-IN", label: "हिन्दी" },
] as const;

type SpeechRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
};

export function VoiceSearch({ onTranscript }: { onTranscript?: (text: string) => void }) {
  const router = useRouter();
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState<string>("en-IN");
  const [heard, setHeard] = useState("");
  const [note, setNote] = useState("");

  function startListening() {
    setNote("");
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setNote("Voice search is supported in Chrome, Edge, and Android browsers.");
      return;
    }
    const rec = new Rec();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setListening(true);
    rec.onresult = (ev) => {
      const text = ev.results?.[0]?.[0]?.transcript?.trim() ?? "";
      setHeard(text);
      if (text) {
        if (onTranscript) {
          onTranscript(text);
        } else {
          router.push(`/shop?q=${encodeURIComponent(text)}`);
        }
      }
    };
    rec.onerror = () => {
      setListening(false);
      setNote("Could not hear clearly. Please try again.");
    };
    rec.onend = () => setListening(false);
    rec.start();
  }

  return (
    <div className="row" style={{ gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <select
        aria-label="Voice language"
        className="input"
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        style={{ width: "auto", minWidth: 105, padding: "6px 10px" }}
      >
        {VOICE_LANGS.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        className={`btn ${listening ? "primary" : "outline"}`}
        onClick={startListening}
        aria-pressed={listening}
      >
        {listening ? "Listening…" : "🎤 Voice search"}
      </button>
      {heard && <span className="small muted">Heard: &ldquo;{heard}&rdquo;</span>}
      {note && <span className="small muted">{note}</span>}
    </div>
  );
}
