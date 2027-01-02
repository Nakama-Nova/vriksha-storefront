"use client";

import { T } from "@/components/T";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore, type ChangeEvent, type FormEvent } from "react";
import { useT } from "@/lib/prefs";
import { ApiError, MAX_PHOTOS, sendEnquiry, sendEnquiryPhotos, type FormFieldItem, type PublicOrder } from "@/lib/api";
import { accountToken, getAccount, sendAccountEnquiry, watchAccount } from "@/lib/account";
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

export function EnquiryForm({
  start,
  whatsapp,
  canCall,
  extraFields = [],
}: {
  start: EnquiryStart;
  whatsapp: string;
  canCall: boolean;
  extraFields?: FormFieldItem[];
}) {
  const tr = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { errors, setErrors, onInput, show } = useFieldErrors(ORDER);
  const hydrated = useHydrated();
  const token = useSyncExternalStore(watchAccount, accountToken, () => null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [done, setDone] = useState<PublicOrder | null>(null);
  const [lost, setLost] = useState(0); // pictures that did not upload
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoNote, setPhotoNote] = useState("");
  const previews = useMemo(
    () =>
      photos.map((f) => {
        const url = URL.createObjectURL(f);
        return url.startsWith("blob:") ? url : "";
      }),
    [photos],
  );
  const { piece, finish } = start;
  const startWhat = piece ? `${piece} (custom version)` : "";
  const startNote = [finish && `Finish: ${finish}.`, piece && "Tell us what you would like changed."].filter(Boolean).join(" ");

  useEffect(() => {
    if (!token) return;
    getAccount().then(
      (me) => {
        if (me.name) setName((prev) => prev || me.name || "");
        if (me.phone) setPhone((prev) => prev || me.phone || "");
      },
      () => {},
    );
  }, [token]);

  useEffect(() => {
    return () => previews.forEach((u) => u && URL.revokeObjectURL(u));
  }, [previews]);

  function onPickPhotos(e: ChangeEvent<HTMLInputElement>) {
    const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
    const picked = Array.from(e.target.files ?? []).filter((f) => f.size > 0 && allowed.has(f.type));
    if (!picked.length) return;
    const combined = [...photos, ...picked];
    if (combined.length > MAX_PHOTOS) {
      setPhotoNote(`Only the first ${MAX_PHOTOS} pictures will be sent.`);
    } else {
      setPhotoNote("");
    }
    setPhotos(combined.slice(0, MAX_PHOTOS));
    e.target.value = "";
  }

  function removePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPhotoNote("");
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const found = check(f, RULES);
    if (Object.keys(found).length) return show(found);
    setErrors({});
    const text = (k: string) => String(f.get(k) ?? "").trim();
    const extraLines = extraFields
      .filter((fld) => fld.enabled)
      .map((fld) => {
        const val = text(`extra_${fld.id}`);
        return val ? `${fld.label}: ${val}` : "";
      })
      .filter(Boolean);
    const fullDescription = extraLines.length
      ? `${text("description")}\n\n${extraLines.join("\n")}`
      : text("description");
    const payload = {
      name: text("name"),
      phone: text("phone"),
      what: text("what"),
      description: fullDescription,
      wood: text("wood") || undefined,
      size: text("size") || undefined,
      budget: text("budget") || undefined,
    };
    setBusy(true);
    try {
      const sent = accountToken() ? await sendAccountEnquiry(payload) : await sendEnquiry(payload);
      // the request is in; a picture that fails must not look like the whole thing failed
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
        <h2><T k="Thank you, we have your enquiry." /></h2>
        <p><T k="Your reference is" />{" "}<strong>{done.order_number}</strong><T k=". We will send a quote on WhatsApp" /><T k={canCall ? ` or call you on the number you gave` : ""} /><T k=". You pay an advance only after you approve it." /></p>
        {lost > 0 && (
          <p className="alert error">
            {lost === 1 ? "One picture" : `${lost} pictures`}{" "}<T k="did not upload. Please send" />{" "}<T k={lost === 1 ? "it" : "them"} />{" "}<T k="on WhatsApp and quote your reference." /></p>
        )}
        <div className="row">
          <Link href={`/track?order=${encodeURIComponent(done.order_number)}`} className="btn primary"><T k="Track this enquiry" /></Link>
          {wa && (
            <a href={wa} className="btn outline" target="_blank" rel="noopener noreferrer"><T k="Message us on WhatsApp" /></a>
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
          <label htmlFor="name"><T k="Your name" /></label>
          <input id="name" name="name" className="input" required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} {...fieldA11y("name", errors)} />
          <FieldError name="name" errors={errors} />
        </div>
        <div className="field">
          <label htmlFor="phone"><T k="WhatsApp number" /></label>
          <input id="phone" name="phone" className="input" type="tel" inputMode="tel" required autoComplete="tel" placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} {...fieldA11y("phone", errors)} />
          <FieldError name="phone" errors={errors} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="what"><T k="What would you like made?" /></label>
        <input id="what" name="what" className="input" required minLength={2} maxLength={200} defaultValue={startWhat} placeholder={tr("e.g. Door frame, dining table")} {...fieldA11y("what", errors)} />
        <FieldError name="what" errors={errors} />
      </div>
      <div className="grid2">
        <div className="field">
          <label htmlFor="wood"><T k="Wood preference" /></label>
          <input id="wood" name="wood" className="input" maxLength={100} defaultValue={start.wood} placeholder={tr("Teak, rosewood, not sure")} />
        </div>
        <div className="field">
          <label htmlFor="size"><T k="Approx. size (L × W × H, mm)" /></label>
          <input id="size" name="size" className="input" maxLength={100} defaultValue={start.size} placeholder="e.g. 1200 × 600 × 750" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="description"><T k="Describe your idea" /></label>
        <textarea id="description" name="description" className="textarea" required minLength={5} maxLength={2000} defaultValue={startNote} placeholder={tr("Style, motifs, where it will be used, anything that matters to you")} {...fieldA11y("description", errors)} />
        <FieldError name="description" errors={errors} />
      </div>
      <div className="field">
        <label htmlFor="budget"><T k="Budget (optional)" /></label>
        <input id="budget" name="budget" className="input" maxLength={100} placeholder={tr("Approximate range in ₹")} />
      </div>
      {extraFields
        .filter((fld) => fld.enabled)
        .map((fld) => (
          <div className="field" key={fld.id}>
            <label htmlFor={`extra_${fld.id}`}>
              <T k={fld.label} />
              {!fld.required ? ` (${tr("optional")})` : ""}
            </label>
            {fld.field_type === "textarea" ? (
              <textarea
                id={`extra_${fld.id}`}
                name={`extra_${fld.id}`}
                className="textarea"
                required={fld.required}
                maxLength={500}
              />
            ) : fld.field_type === "select" ? (
              <select
                id={`extra_${fld.id}`}
                name={`extra_${fld.id}`}
                className="input"
                required={fld.required}
                defaultValue=""
              >
                <option value="">{tr("Select...")}</option>
                {fld.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={`extra_${fld.id}`}
                name={`extra_${fld.id}`}
                className="input"
                required={fld.required}
                maxLength={200}
              />
            )}
          </div>
        ))}
      <div className="field">
        <label htmlFor="photos"><T k="Photos or a sketch (optional, up to" />{" "}{MAX_PHOTOS})</label>
        <input
          id="photos"
          name="photos"
          className="input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={photos.length >= MAX_PHOTOS}
          aria-describedby="photos-note"
          onChange={onPickPhotos}
        />
        <p id="photos-note" className="small muted">
          <T k={photoNote || "JPG, PNG or WebP, up to 10 MB each."} />{photos.length > 0 ? ` (${photos.length}/${MAX_PHOTOS})` : ""}
        </p>
        {photos.length > 0 && (
          <div className="photo-previews">
            {photos.map((_, i) => {
              const src = previews[i];
              return (
                <div className="photo-preview" key={i}>
                  {src && src.startsWith("blob:") && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt={`Selected photo ${i + 1}`} />
                  )}
                  <button
                    type="button"
                    className="photo-preview-remove"
                    onClick={() => removePhoto(i)}
                    aria-label={`${tr("Remove")} ${i + 1}`}
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <p className="small muted"><T k="We use your details only to reply to you; see our" />{" "}<Link href="/privacy"><T k="privacy policy" /></Link>.
      </p>
      {error && (
        <div className="alert error" role="alert">
          <T k={error} />
        </div>
      )}
      <button type="submit" className="btn primary block" disabled={busy || !hydrated}>
        <T k={busy ? "Sending…" : "Send enquiry"} />
      </button>
      <p className="small muted"><T k="We use your number only to reply about this enquiry." /></p>
    </form>
  );
}
