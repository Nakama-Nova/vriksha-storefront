"use client";

import { T } from "@/components/T";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useT } from "@/lib/prefs";
import { ApiError, progressPhotoUrl, trackOrder, type ProgressPhoto, type PublicOrder } from "@/lib/api";
import { dateText, rupees } from "@/lib/format";
import { check, rules } from "@/lib/formErrors";
import { ErrorSummary, FieldError, fieldA11y, useFieldErrors, useHydrated } from "./FormErrors";
import { PayOnline } from "./PayOnline";

// Order lifecycle (backend): draft -> confirmed -> in_production -> ready -> delivered
const STEPS = [
  ["draft", "Received"],
  ["confirmed", "Confirmed"],
  ["in_production", "In production"],
  ["ready", "Ready"],
  ["delivered", "Delivered"],
] as const;

const STAGE_LABELS: Record<string, string> = {
  timber_selected: "Timber selected",
  rough_carving: "Rough carving",
  cnc_carving: "CNC carving",
  hand_finishing: "Hand finishing",
  polishing: "Polishing",
  ready: "Ready",
};

function stageLabel(stage: string): string {
  if (STAGE_LABELS[stage]) return STAGE_LABELS[stage];
  const clean = stage.replace(/_/g, " ").trim();
  return clean ? clean[0].toUpperCase() + clean.slice(1) : "Workshop update";
}

function Progress({ status }: { status: string }) {
  if (status === "cancelled") return <div className="alert error"><T k="This order was cancelled. Call us if you have questions." /></div>;
  const at = STEPS.findIndex(([s]) => s === status);
  return (
    <ol className="progress" aria-label="Order progress" style={{ listStyle: "none", padding: 0, margin: 0 }}>
      {STEPS.map(([s, label], i) => {
        const state = i < at ? "done" : i === at ? "now" : "";
        return (
          <li key={s} style={{ display: "contents" }}>
            <div className={`step ${state}`} aria-current={i === at ? "step" : undefined}>
              <span className="dot">{i < at ? "✓" : i === at ? "●" : ""}</span>
              <span><T k={label} /></span>
            </div>
            {i < STEPS.length - 1 && <span className={`line${i < at ? " done" : ""}`} aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}

const ORDER = ["number", "phone"];
const LABELS: Record<string, string> = { number: "Order number", phone: "Phone number" };
const RULES = {
  number: [rules.required("Enter your order number, like ORD-2026-0014")],
  phone: [rules.mobile("Enter the 10-digit mobile number you ordered with")],
};

/** `initialNumber`: the order number from the link in our emails, so the customer only has to add their phone number. */
export function TrackForm({ initialNumber = "" }: { initialNumber?: string }) {
  const tr = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { errors, setErrors, onInput, show } = useFieldErrors(ORDER);
  const hydrated = useHydrated();
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [phone, setPhone] = useState(""); // the number this order was found with
  const [thanks, setThanks] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setOrder(null);
    setThanks(false);
    const f = new FormData(e.currentTarget);
    const found = check(f, RULES);
    if (Object.keys(found).length) return show(found);
    setErrors({});
    setBusy(true);
    try {
      const used = String(f.get("phone") ?? "");
      setOrder(await trackOrder(String(f.get("number") ?? ""), used));
      setPhone(used);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 404
          ? "We could not find that order. Check the order number and the phone number you used."
          : err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 28 }}>
      <ErrorSummary errors={errors} labels={LABELS} order={ORDER} />
      <form className="row" style={{ alignItems: "flex-end" }} onSubmit={onSubmit} onInput={onInput} noValidate>
        <div className="field" style={{ flex: "1 1 220px" }}>
          <label htmlFor="number"><T k="Order number" /></label>
          <input id="number" name="number" className="input" required placeholder="e.g. ORD-2026-0014" autoCapitalize="characters" defaultValue={initialNumber} {...fieldA11y("number", errors, "number-hint")} />
          <FieldError name="number" errors={errors} />
          <p id="number-hint" className="small muted"><T k="It starts with ORD- and is in our confirmation email and on the thank-you page." /></p>
        </div>
        <div className="field" style={{ flex: "1 1 220px" }}>
          <label htmlFor="phone"><T k="Phone number" /></label>
          {/* With the order number already filled in from an email link, the phone number is the only thing left to type. */}
          <input id="phone" name="phone" className="input" type="tel" required autoComplete="tel" placeholder={tr("The number you ordered with")} autoFocus={initialNumber !== ""} {...fieldA11y("phone", errors)} />
          <FieldError name="phone" errors={errors} />
        </div>
        <button type="submit" className="btn primary" disabled={busy || !hydrated}>
          <T k={busy ? "Checking…" : "Track order"} />
        </button>
      </form>
      <p className="small muted"><T k="We use these only to find your order; see our" />{" "}<Link href="/privacy"><T k="privacy policy" /></Link>.</p>

      <div aria-live="polite">
        {error && (
          <div className="alert error" role="alert">
            <T k={error} />
          </div>
        )}
      </div>

      {order && (
        <div className="card stack" style={{ gap: 24 }}>
          <div className="row between">
            <div className="stack" style={{ gap: 2 }}>
              <h2 style={{ fontSize: "2rem" }}>{order.order_number}</h2>
              <p className="muted small"><T k="Placed on" />{" "}{dateText(order.placed_on)}
                {order.expected_delivery ? ` · Expected delivery ${dateText(order.expected_delivery)}` : ""}
              </p>
            </div>
            {order.order_type === "custom" && <span className="chip"><T k="Custom piece" /></span>}
          </div>
          <Progress status={order.status} />
          <div className="stack" style={{ gap: 8, borderTop: "1px solid var(--line)", paddingTop: 16 }}>
            {order.items.map((l, i) => (
              <div className="sum-row" key={i}>
                <span>
                  {l.name} × {l.quantity}
                </span>
                <span>{Number(l.unit_price) > 0 ? rupees(Number(l.unit_price) * l.quantity) : <T k="Quote pending" />}</span>
              </div>
            ))}
            {Number(order.total) > 0 && (
              <>
                <div className="sum-row muted">
                  <span><T k="Advance received" /></span>
                  <span>{rupees(order.advance_paid)}</span>
                </div>
                <div className="sum-row total">
                  <span><T k="Balance due" /></span>
                  <span>{rupees(order.balance_due)}</span>
                </div>
              </>
            )}
          </div>
          {thanks && (
            <div className="alert ok" role="status"><T k="Thank you, we received your payment." /></div>
          )}
          {order.online_payment && (
            <PayOnline
              key={order.balance_due}
              order={order}
              phone={phone}
              onPaid={(paid) => {
                setOrder(paid);
                setThanks(true);
              }}
            />
          )}
          {order.upi_link && (
            <a className={order.online_payment ? "btn" : "btn primary"} href={order.upi_link} style={{ alignSelf: "flex-start" }}><T k="Pay by UPI" /></a>
          )}
          {order.progress_photos && order.progress_photos.length > 0 && (
            <ProgressPhotos photos={order.progress_photos} phone={phone} />
          )}
          {["confirmed", "in_production", "ready", "delivered"].includes(order.status) && (
            <p>
              <Link href={`/comment?order=${encodeURIComponent(order.order_number)}`}><T k="Tell us how it went" /></Link>
            </p>
          )}
          <p className="small muted"><T k="Questions? Call or WhatsApp us and quote your order number." /></p>
        </div>
      )}
    </div>
  );
}

function ProgressPhotos({ photos, phone }: { photos: ProgressPhoto[]; phone: string }) {
  const tr = useT();
  const box = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<ProgressPhoto | null>(null);

  function open(photo: ProgressPhoto) {
    setActive(photo);
    box.current?.showModal();
  }

  return (
    <div className="stack" style={{ gap: 12, borderTop: "1px solid var(--line)", paddingTop: 16 }}>
      <div>
        <h3 style={{ fontSize: "1.25rem" }}><T k="Workshop progress" /></h3>
        <p className="small muted"><T k="Photos shared by our craftspeople as your piece comes together." /></p>
      </div>
      <div className="progress-photos">
        {photos.map((p) => {
          const label = stageLabel(p.stage);
          return (
            <button
              key={p.id}
              type="button"
              className="progress-photo-card"
              onClick={() => open(p)}
              aria-label={`${tr(label)}${p.note ? `: ${p.note}` : ""}`}
            >
              {/* Private per-order image served with ?phone=... */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={progressPhotoUrl(p.url, phone)} alt={p.note || label} loading="lazy" />
              <div className="progress-photo-meta">
                <span className="chip">{tr(label)}</span>
                <span className="small muted">{dateText(p.taken_at)}</span>
                {p.note && <p className="small">{p.note}</p>}
              </div>
            </button>
          );
        })}
      </div>
      <dialog
        ref={box}
        className="lightbox"
        aria-label={tr("Workshop progress photo")}
        onClose={() => setActive(null)}
        onClick={(e) => e.target === box.current && box.current?.close()}
      >
        {active && (
          <div className="progress-lightbox-body">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={progressPhotoUrl(active.url, phone)} alt={active.note || stageLabel(active.stage)} />
            <div className="progress-lightbox-caption">
              <strong>{tr(stageLabel(active.stage))}</strong>
              <span className="small"> · {dateText(active.taken_at)}</span>
              {active.note && <p className="small" style={{ marginTop: 4 }}>{active.note}</p>}
            </div>
          </div>
        )}
        <button type="button" className="lightbox-close" onClick={() => box.current?.close()} aria-label={tr("Close")}>
          ✕
        </button>
      </dialog>
    </div>
  );
}
