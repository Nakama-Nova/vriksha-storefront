"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ApiError, MAX_PHOTOS, sendEnquiry, sendEnquiryPhotos, type PublicOrder } from "@/lib/api";
import { whatsappUrl } from "@/lib/config";
import { trackEvent } from "@/lib/track";
import { ErrorSummary, FieldError, fieldA11y, useFieldErrors, useHydrated } from "./FormErrors";
import { check, pickFields, rules } from "@/lib/formErrors";

const ORDER = ["name", "phone", "what", "description"];
const LABELS: Record<string, string> = { name: "Your name", phone: "WhatsApp number", what: "What would you like made", description: "Your idea" };
const RULES = {
  name: [rules.minLength(2, "Enter your name")],
  phone: [rules.mobile()],
  what: [rules.minLength(2, "Say what you would like made, like a door frame or a dining table")],
  description: [rules.minLength(5, "Describe your idea in a few words")],
};

/** What a product page's "Ask for a custom version" link filled in (read on the server, see app/custom/page.tsx). */
export type EnquiryStart = { piece: string; finish: string; wood: string; size: string };

export function EnquiryForm({ start, whatsapp, canCall }: { start: EnquiryStart; whatsapp: string; canCall: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { errors, setErrors, onInput, show } = useFieldErrors(ORDER);
  const hydrated = useHydrated();
  const [done, setDone] = useState<PublicOrder | null>(null);
  const [lost, setLost] = useState(0); // pictures that did not upload
  const [photoNote, setPhotoNote] = useState("");
  const { piece, finish } = start;
  const startWhat = piece ? `${piece} (custom version)` : "";
  const startNote = [finish && `Finish: ${finish}.`, piece && "Tell us what you would like changed."].filter(Boolean).join(" ");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const found = check(f, RULES);
    if (Object.keys(found).length) return show(found);
    setErrors({});
    const text = (k: string) => String(f.get(k) ?? "").trim();
    setBusy(true);
    try {
      const sent = await sendEnquiry({
        name: text("name"),
        phone: text("phone"),
        what: text("what"),
        description: text("description"),
        wood: text("wood") || undefined,
        size: text("size") || undefined,
        budget: text("budget") || undefined,
      });
      // the request is in; a picture that fails must not look like the whole thing failed
      const photos = f.getAll("photos").filter((p): p is File => p instanceof File && p.size > 0);
      setLost(await sendEnquiryPhotos(sent.order_number, text("phone"), photos));
      setDone(sent);
      trackEvent("enquiry_sent");
    } catch (err) {
      const fromServer = err instanceof ApiError ? pickFields(err.fields, {}) : {};
      const mine = Object.fromEntries(Object.entries(fromServer).filter(([k]) => ORDER.includes(k)));
      if (Object.keys(mine).length) show(mine);
      else setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    const wa = whatsappUrl(`Hello, I sent a custom order enquiry (${done.order_number}).`, whatsapp);
    return (
      <div className="card warm stack" role="status">
        <h2>Thank you, we have your enquiry.</h2>
        <p>
          Your reference is <strong>{done.order_number}</strong>. We will send a quote on WhatsApp
          {canCall ? ` or call you on the number you gave` : ""}. You pay an advance only after you approve it.
        </p>
        {lost > 0 && (
          <p className="alert error">
            {lost === 1 ? "One picture" : `${lost} pictures`} did not upload. Please send {lost === 1 ? "it" : "them"} on WhatsApp and quote your reference.
          </p>
        )}
        <div className="row">
          <Link href="/track" className="btn primary">
            Track this enquiry
          </Link>
          {wa && (
            <a href={wa} className="btn outline" target="_blank" rel="noopener noreferrer">
              Message us on WhatsApp
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <form className="card stack" onSubmit={onSubmit} onInput={onInput} noValidate style={{ gap: 18 }}>
      <ErrorSummary errors={errors} labels={LABELS} order={ORDER} />
      <div className="grid2">
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input id="name" name="name" className="input" required minLength={2} maxLength={100} autoComplete="name" {...fieldA11y("name", errors)} />
          <FieldError name="name" errors={errors} />
        </div>
        <div className="field">
          <label htmlFor="phone">WhatsApp number</label>
          <input id="phone" name="phone" className="input" type="tel" inputMode="tel" required autoComplete="tel" placeholder="98765 43210" {...fieldA11y("phone", errors)} />
          <FieldError name="phone" errors={errors} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="what">What would you like made?</label>
        <input id="what" name="what" className="input" required minLength={2} maxLength={200} defaultValue={startWhat} placeholder="e.g. Door frame, dining table" {...fieldA11y("what", errors)} />
        <FieldError name="what" errors={errors} />
      </div>
      <div className="grid2">
        <div className="field">
          <label htmlFor="wood">Wood preference</label>
          <input id="wood" name="wood" className="input" maxLength={100} defaultValue={start.wood} placeholder="Teak, rosewood, not sure" />
        </div>
        <div className="field">
          <label htmlFor="size">Approx. size (L × W × H, mm)</label>
          <input id="size" name="size" className="input" maxLength={100} defaultValue={start.size} placeholder="e.g. 1200 × 600 × 750" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="description">Describe your idea</label>
        <textarea id="description" name="description" className="textarea" required minLength={5} maxLength={2000} defaultValue={startNote} placeholder="Style, motifs, where it will be used, anything that matters to you" {...fieldA11y("description", errors)} />
        <FieldError name="description" errors={errors} />
      </div>
      <div className="field">
        <label htmlFor="budget">Budget (optional)</label>
        <input id="budget" name="budget" className="input" maxLength={100} placeholder="Approximate range in ₹" />
      </div>
      <div className="field">
        <label htmlFor="photos">Photos or a sketch (optional, up to {MAX_PHOTOS})</label>
        <input
          id="photos"
          name="photos"
          className="input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          aria-describedby="photos-note"
          onChange={(e) => setPhotoNote((e.target.files?.length ?? 0) > MAX_PHOTOS ? `Only the first ${MAX_PHOTOS} will be sent.` : "")}
        />
        <p id="photos-note" className="small muted">
          {photoNote || "JPG, PNG or WebP, up to 10 MB each."}
        </p>
      </div>
      <p className="small muted">
        We use your details only to reply to you; see our <Link href="/privacy">privacy policy</Link>.
      </p>
      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}
      <button type="submit" className="btn primary block" disabled={busy || !hydrated}>
        {busy ? "Sending…" : "Send enquiry"}
      </button>
      <p className="small muted">We use your number only to reply about this enquiry.</p>
    </form>
  );
}
