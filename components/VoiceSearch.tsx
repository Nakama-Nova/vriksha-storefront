"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const VOICE_LANGS = [
  { code: "auto", short: "Auto", label: "Auto-detect" },
  { code: "en-IN", short: "EN", label: "English" },
  { code: "te-IN", short: "తె", label: "తెలుగు" },
  { code: "ta-IN", short: "த", label: "தமிழ்" },
  { code: "kn-IN", short: "ಕ", label: "ಕನ್ನಡ" },
  { code: "hi-IN", short: "हि", label: "हिन्दी" },
] as const;

const LANG_MAP: Record<string, string> = {
  en: "en-IN",
  te: "te-IN",
  ta: "ta-IN",
  kn: "kn-IN",
  hi: "hi-IN",
};

const STORAGE_KEY = "vriksha-voice-lang";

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

export function VoiceSearch({
  onTranscript,
  inputSelector,
}: {
  onTranscript?: (text: string) => void;
  inputSelector?: string;
}) {
  const router = useRouter();
  const recRef = useRef<SpeechRecognitionInstance | null>(null);
  const latestRef = useRef("");
  const committedRef = useRef(false);

  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState<string>(() => {
    if (typeof window === "undefined") return "auto";
    try {
      return localStorage.getItem(STORAGE_KEY) || "auto";
    } catch {
      return "auto";
    }
  });
  const [showLangs, setShowLangs] = useState(false);
  const [heard, setHeard] = useState("");
  const [detected, setDetected] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    return () => {
      try {
        recRef.current?.abort();
      } catch {
        // ignore
      }
      recRef.current = null;
    };
  }, []);

  function commitTranscript(text: string) {
    const cleaned = text.trim();
    if (!cleaned || committedRef.current) return;
    committedRef.current = true;
    if (onTranscript) {
      onTranscript(cleaned);
    } else {
      const sel = inputSelector || 'form.hero-search input[name="q"]';
      const input = document.querySelector<HTMLInputElement>(sel);
      if (input) input.value = cleaned;
      router.push(`/shop?q=${encodeURIComponent(cleaned)}`);
    }
  }

  function changeLang(next: string) {
    setLang(next);
    setShowLangs(false);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }

  function stopListening() {
    try {
      recRef.current?.stop();
    } catch {
      // ignore
    }
    recRef.current = null;
    setListening(false);
    if (latestRef.current && !committedRef.current) {
      commitTranscript(latestRef.current);
    }
  }

  function startListening() {
    if (listening) {
      stopListening();
      return;
    }

    setNote("");
    setHeard("");
    setDetected("");
    latestRef.current = "";
    committedRef.current = false;

    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      const sel = inputSelector || 'form.hero-search input[name="q"]';
      document.querySelector<HTMLInputElement>(sel)?.focus();
      setNote("Tap your keyboard mic or type to search (browser voice API unavailable here).");
      return;
    }

    if (typeof window !== "undefined" && !window.isSecureContext) {
      setNote("Voice search requires an HTTPS connection.");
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

        latestRef.current = text;
        setHeard(text);
        setDetected(detectScriptName(text));

        if (onTranscript) {
          onTranscript(text);
        } else {
          const sel = inputSelector || 'form.hero-search input[name="q"]';
          const input = document.querySelector<HTMLInputElement>(sel);
          if (input) input.value = text;
        }

        if (result.isFinal === true) {
          recRef.current = null;
          setListening(false);
          commitTranscript(text);
        }
      };

      rec.onerror = (ev) => {
        recRef.current = null;
        setListening(false);
        const code = ev?.error || "";
        if (code === "not-allowed" || code === "service-not-allowed") {
          setNote("Allow microphone access in your browser to use voice search.");
        } else if (code === "no-speech") {
          setNote("Didn’t catch anything — tap the mic and speak clearly.");
        } else if (code === "audio-capture") {
          setNote("No microphone found on this device.");
        } else if (code === "network") {
          setNote("Voice search needs an active internet connection.");
        } else if (code === "language-not-supported" && activeLang !== "en-IN") {
          changeLang("en-IN");
          setNote("Switched voice language to English for this device.");
        } else if (code !== "aborted") {
          setNote("Could not hear clearly. Please try again.");
        }
      };

      rec.onend = () => {
        recRef.current = null;
        setListening(false);
        if (latestRef.current && !committedRef.current) {
          commitTranscript(latestRef.current);
        }
      };

      setListening(true);
      rec.start();
    } catch {
      recRef.current = null;
      setListening(false);
      setNote("Could not start microphone. Please allow mic access and try again.");
    }
  }

  const activeLangMeta = VOICE_LANGS.find((l) => l.code === lang) ?? VOICE_LANGS[0];

  return (
    <div className="voice-inline">
      <div className="voice-controls">
        <button
          type="button"
          className={`voice-lang-pill${showLangs ? " open" : ""}`}
          onClick={() => setShowLangs((s) => !s)}
          aria-expanded={showLangs}
          aria-label={`Voice language: ${activeLangMeta.label}`}
          title={`Voice language: ${activeLangMeta.label}`}
        >
          {activeLangMeta.short}
        </button>
        <button
          type="button"
          className={`voice-mic-btn${listening ? " listening" : ""}`}
          onClick={startListening}
          aria-pressed={listening}
          aria-label={listening ? "Stop voice search" : "Search by voice"}
          title={listening ? "Listening… tap to stop" : "Search by voice"}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="2" width="6" height="11" rx="3" />
            <path d="M5 10a7 7 0 0 0 14 0" />
            <line x1="12" y1="17" x2="12" y2="21" />
            <line x1="8" y1="21" x2="16" y2="21" />
          </svg>
        </button>
      </div>

      {showLangs && (
        <div className="voice-lang-menu" role="menu" aria-label="Voice language">
          {VOICE_LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              role="menuitemradio"
              aria-checked={lang === l.code}
              className={`voice-lang-opt${lang === l.code ? " active" : ""}`}
              onClick={() => changeLang(l.code)}
            >
              <span>{l.label}</span>
              {lang === l.code && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}

      {(listening || heard || note) && (
        <div className="voice-feedback" role="status" aria-live="polite">
          {listening && !heard && <span>Listening ({activeLangMeta.label})… speak now</span>}
          {heard && (
            <span>
              {detected ? `${detected}: ` : ""}&ldquo;{heard}&rdquo;
            </span>
          )}
          {note && <span>{note}</span>}
        </div>
      )}
    </div>
  );
}
