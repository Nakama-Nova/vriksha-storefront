"use client";

import { T } from "@/components/T";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api";
import { signInWithGoogle } from "@/lib/account";
import { GOOGLE_CLIENT_ID } from "@/lib/config";

const SCRIPT = "https://accounts.google.com/gsi/client";

type Google = {
  accounts: {
    id: {
      initialize: (options: { client_id: string; callback: (r: { credential: string }) => void }) => void;
      renderButton: (el: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
};

/** Google's own "Continue with Google" button. Its script loads only on the sign-in screen. */
export function GoogleSignIn() {
  const spot = useRef<HTMLDivElement>(null);
  const [waiting, setWaiting] = useState(""); // a first-time credential, until the terms are accepted
  const [error, setError] = useState("");

  async function enter(credential: string, acceptTerms: boolean) {
    setError("");
    try {
      await signInWithGoogle(credential, acceptTerms);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) setWaiting(credential);
      else setError(err instanceof ApiError ? err.message : "Google sign-in did not work. Use an emailed code.");
    }
  }

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    const draw = () => {
      const google = (window as unknown as { google?: Google }).google;
      if (!google || !spot.current) return;
      google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: (r) => enter(r.credential, false) });
      google.accounts.id.renderButton(spot.current, { theme: "outline", size: "large", text: "continue_with", width: 280 });
    };
    if ((window as unknown as { google?: Google }).google) return draw();
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.onload = draw; // blocked or offline: no button, the emailed code still works
    document.body.appendChild(s);
    return () => s.remove();
  }, []);

  if (!GOOGLE_CLIENT_ID) return null;

  function accept(e: FormEvent) {
    e.preventDefault();
    enter(waiting, true);
  }

  return (
    <div className="stack" style={{ gap: 12 }}>
      <div ref={spot} />
      {waiting && (
        <form className="stack" style={{ gap: 12 }} onSubmit={accept}>
          <label className="row" style={{ gap: 8 }}>
            <input type="checkbox" required />
            <span><T k="I accept the" />{" "}<Link href="/terms"><T k="terms" /></Link>{" "}<T k="and" />{" "}<Link href="/privacy"><T k="privacy policy" /></Link>
            </span>
          </label>
          <button type="submit" className="btn primary"><T k="Create my account" /></button>
        </form>
      )}
      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}
      <p className="muted"><T k="or" /></p>
    </div>
  );
}
