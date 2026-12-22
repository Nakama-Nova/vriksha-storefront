"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

const VOICE_LANGS = [
  { code: "auto", label: "Auto-detect" },
  { code: "en-IN", label: "English" },
  { code: "te-IN", label: "తెలుగు" },
  { code: "ta-IN", label: "தமிழ்" },
  { code: "kn-IN", label: "ಕನ್ನಡ" },
  { code: "hi-IN", label: "हिन्दी" },
] as const;

const LANG_MAP: Record<string, string> = {
  en: "en-IN",
  te: "te-IN",
  ta: "ta-IN",
  kn: "kn-IN",
  hi: "hi-IN",
};

function detectPreferredLang(): string {
  if (typeof document !== "undefined") {
    const htmlLang = (document.documentElement.lang || "").toLowerCase().split("-")[0];
    if (htmlLang && htmlLang !== "en" && LANG_MAP[htmlLang]) {
      return LANG_MAP[htmlLang];
    }
  }
  if (typeof navigator !== "undefined") {
    const candidates = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const c of candidates) {
      const norm = (c || "").toLowerCase();
      const base = norm.split("-")[0];
      if (LANG_MAP[base]) {
        return norm.includes("-") ? c : LANG_MAP[base];
      }
    }
  }
  return "en-IN";
}

function detectScriptName(text: string): string {
  if (/[\u0C00-\u0C7F]/.test(text)) return "తెలుగు";
  if (/[\u0B80-\u0BFF]/.test(text)) return "தமிழ்";
  if (/[\u0C80-\u0CFF]/.test(text)) return "ಕನ್ನಡ";
  if (/[\u0900-\u097F]/.test(text)) return "हिन्दी";
  return "English";
}

type SpeechAlt = { transcript: string };
type SpeechResult = ArrayLike<SpeechAlt> & { isFinal?: boolean };
type SpeechEvent = { results: ArrayLike<SpeechResult> };
type SpeechErrorEvent = { error?: string };

type SpeechRecognitionInstance = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((ev: SpeechEvent) => void) | null;
  onerror: ((ev: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export function VoiceSearch({ onTranscript }: { onTranscript?: (text: string) => void }) {
  const router = useRouter();
  const recRef = useRef<SpeechRecognitionInstance | null>(null);
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState<string>("auto");
  const [heard, setHeard] = useState("");
  const [detected, setDetected] = useState("");
  const [note, setNote] = useState("");

  function stopListening() {
    try {
      recRef.current?.stop();
    } catch {
      // ignore if already stopped
    }
    recRef.current = null;
    setListening(false);
  }

  function startListening() {
    if (listening) {
      stopListening();
      return;
    }

    setNote("");
    setHeard("");
    setDetected("");

    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setNote("Voice search requires Chrome, Edge, or Android browser on HTTPS.");
      return;
    }

    if (typeof window !== "undefined" && !window.isSecureContext) {
      setNote("Microphone requires a secure HTTPS connection.");
      return;
    }

    const activeLang = lang === "auto" ? detectPreferredLang() : lang;

    try {
      const rec = new Rec();
      recRef.current = rec;
      rec.lang = activeLang;
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      rec.onresult = (ev) => {
        const lastIdx = ev.results.length - 1;
        if (lastIdx < 0) return;
        const result = ev.results[lastIdx];
        const text = result?.[0]?.transcript?.trim() ?? "";
        if (!text) return;
        setHeard(text);
        setDetected(detectScriptName(text));

        if (result.isFinal !== false) {
          recRef.current = null;
          setListening(false);
          if (onTranscript) {
            onTranscript(text);
          } else {
            const input = document.querySelector<HTMLInputElement>('form.hero-search input[name="q"]');
            if (input) input.value = text;
            router.push(`/shop?q=${encodeURIComponent(text)}`);
          }
        }
      };

      rec.onerror = (ev) => {
        recRef.current = null;
        setListening(false);
        const code = ev?.error || "";
        if (code === "not-allowed" || code === "service-not-allowed") {
          setNote("Microphone permission denied. Please allow mic access in your browser.");
        } else if (code === "no-speech") {
          setNote("No speech heard. Tap again and speak clearly.");
        } else if (code === "audio-capture") {
          setNote("No microphone found on this device.");
        } else if (code === "network") {
          setNote("Speech recognition needs an active internet connection.");
        } else if (code === "language-not-supported" && activeLang !== "en-IN") {
          setLang("en-IN");
          setNote("Selected language not supported on this device; switched to English.");
        } else if (code !== "aborted") {
          setNote("Could not hear clearly. Please try again.");
        }
      };

      rec.onend = () => {
        recRef.current = null;
        setListening(false);
      };

      setListening(true);
      rec.start();
    } catch {
      recRef.current = null;
      setListening(false);
      setNote("Could not start microphone. Please allow mic access and try again.");
    }
  }

  return (
    <div className="row" style={{ gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <select
        aria-label="Voice language"
        className="input"
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        style={{ width: "auto", minWidth: 115, padding: "6px 10px" }}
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
        {listening ? "Listening… (tap to stop)" : "🎤 Voice search"}
      </button>
      {heard && (
        <span className="small muted">
          Heard{detected ? ` (${detected})` : ""}: &ldquo;{heard}&rdquo;
        </span>
      )}
      {note && <span className="small muted">{note}</span>}
    </div>
  );
}
