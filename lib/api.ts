// Client for the public website API (nakamadesk-backend /public/*).
// Server components call it with caching; the browser calls it fresh.

import { API_URL, SITE_URL } from "./config";
import { isOvernight, OVERNIGHT_NOTICE } from "./hours";

export type Image = { url: string; alt: string | null };

export type Spec = { label: string; value: string };

export type Product = {
  slug: string;
  name: string;
  item_type: string; // "furniture" or "sculpture"
  short_desc: string | null;
  price: string; // decimal string, e.g. "18500.00"
  made_to_order: boolean;
  lead_time_days: number | null;
  in_stock: boolean;
  wood_type: string | null;
  dimensions_mm: { l?: number; w?: number; h?: number } | null;
  category: string | null;
  // Typed by staff, all optional (and absent until the backend that sends them is released)
  highlights?: string[];
  specs?: Spec[];
  care_instructions?: string | null;
  warranty?: string | null;
  images: Image[];
  renders: Image[]; // finished-piece render pictures
  model_url: string | null;
  ribbon?: string | null; // new, bestseller, few_left or offer: a label staff put on the photo
};

export type OrderLine = { name: string; quantity: number; unit_price: string };

export type ProgressPhoto = {
  id: string;
  stage: string;
  note: string | null;
  taken_at: string;
  url: string;
};

export type PublicOrder = {
  order_number: string;
  status: string;
  order_type: string;
  placed_on: string;
  expected_delivery: string | null;
  total: string;
  advance_paid: string;
  balance_due: string;
  upi_link: string | null; // opens a UPI app; only once staff confirmed and money is due
  items: OrderLine[];
  online_payment?: boolean; // the order can be paid right here, through Razorpay
  progress_photos?: ProgressPhoto[]; // workshop progress photos
};

/** What Razorpay's payment window needs. Nothing secret. */
export type PayStarted = { key_id: string; gateway_order_id: string; amount_paise: number; order_number: string };

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    /** For a 422: what the server said about each field, by the server's field name. */
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

/** Backend media paths are relative ("/media/..."); make them absolute. */
export const mediaUrl = (path: string) => (path.startsWith("http") ? path : `${API_URL}${path}`);

/**
 * A smaller copy of a photo for link previews (WhatsApp, Facebook, search results). The original is about 1 MB,
 * and WhatsApp skips the preview picture when it is much over 300 KB. This is this site's own image optimiser
 * (see `images` in next.config.ts), so it only works for photos from the shop's server; any other address is
 * returned as it is. The width and quality must be ones next/image allows: 640 is a default width, 75 the default quality.
 *
 * The optimiser answers in WebP only when the caller says it accepts WebP; a crawler that sends `Accept: star/star`
 * gets a PNG, which is larger (still far smaller than the original). That is why the width is small: 640 is plenty
 * for a preview card. If previews still do not show in WhatsApp, the fix is a ready-made JPEG under 300 KB from the backend.
 */
export function shareImageUrl(path: string): string {
  const src = mediaUrl(path);
  return src.startsWith(`${API_URL}/media/`) ? `${SITE_URL}/_next/image?url=${encodeURIComponent(src)}&w=640&q=75` : src;
}

/** A 422's per-field messages: {field: "message"}, first message per field. */
export function fieldErrorsFrom(body: unknown): Record<string, string> {
  const detail = (body as { detail?: unknown } | null)?.detail;
  const out: Record<string, string> = {};
  if (Array.isArray(detail)) {
    for (const item of detail as { msg?: string; loc?: unknown[] }[]) {
      const field = Array.isArray(item.loc) && item.loc.length ? String(item.loc[item.loc.length - 1]) : "";
      if (field && item.msg && !(field in out)) out[field] = item.msg.replace(/^Value error, /, "");
    }
  }
  return out;
}

/** FastAPI errors: {detail: "text"} or {detail: [{msg, loc}]} for validation. */
function messageFrom(body: unknown, status: number): string {
  const detail = (body as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length) {
    const first = detail[0] as { msg?: string; loc?: unknown[] };
    const field = Array.isArray(first.loc) ? String(first.loc[first.loc.length - 1]) : "";
    return field ? `${field}: ${first.msg}` : (first.msg ?? "Please check the form");
  }
  if (status === 429) return "Too many requests. Please try again in a minute.";
  return "Something went wrong. Please try again.";
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    const signal = init?.signal ?? (typeof window === "undefined" ? AbortSignal.timeout(5000) : undefined);
    res = await fetch(`${API_URL}${path}`, signal ? { ...init, signal } : init);
  } catch {
    throw new ApiError(isOvernight() ? OVERNIGHT_NOTICE : "Cannot reach the shop server. Please try again shortly.", 0);
  }
  if (!res.ok) {
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {}
    throw new ApiError(messageFrom(body, res.status), res.status, fieldErrorsFrom(body));
  }
  return res.json() as Promise<T>;
}

// ---- server side: cached for a minute so the shop stays fast and cheap ----
const REVALIDATE = { next: { revalidate: 60 } } as const;
const PAGE = 50; // the API's maximum page size

// When the shop's server is briefly unreachable (a release restarting it, a hiccup), a page that is rebuilt in that
// moment must not turn into "could not load" for everyone. So the last catalogue and products that loaded fine are kept
// in memory and shown instead. (Memory belongs to one running copy of the site; it covers the usual short gaps, and a
// copy that has never loaded anything still shows the notice.)
let lastCatalog: Product[] | null = null;
const lastProducts = new Map<string, Product>();

/** Whole catalogue; the last good one if the backend cannot be reached now; null if there never was one. */
export async function getCatalog(): Promise<Product[] | null> {
  try {
    const all: Product[] = [];
    for (let offset = 0; offset < PAGE * 4; offset += PAGE) {
      const page = await request<Product[]>(`/public/catalog?limit=${PAGE}&offset=${offset}`, REVALIDATE);
      all.push(...page);
      if (page.length < PAGE) break;
    }
    lastCatalog = all;
    return all;
  } catch {
    return lastCatalog;
  }
}

/**
 * One product; null only when the server says it does not exist. If the server cannot be reached the last good copy
 * is used, and with none the error is thrown (the page shows an error and is not cached), so a short outage can never
 * turn a real product page into a "not found" that lingers.
 */
export const getProduct = (slug: string) => oneOrLastGood(lastProducts, slug, `/public/catalog/${encodeURIComponent(slug)}`);

async function oneOrLastGood<T>(kept: Map<string, T>, slug: string, path: string): Promise<T | null> {
  try {
    const found = await request<T>(path, REVALIDATE);
    kept.set(slug, found);
    return found;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      kept.delete(slug);
      return null;
    }
    const last = kept.get(slug);
    if (last) return last;
    throw err;
  }
}

/** Pieces to show next to the ones looked at: bought together, then alike, then best sellers. */
export const getRecommended = (seen: string[], init: RequestInit = { cache: "no-store" }) =>
  request<Product[]>(`/public/recommendations?limit=4&seen=${encodeURIComponent(seen.join(","))}`, init);

/** The same for a product page, cached like the page; null when the server cannot say. */
export const getRecommendedFor = (slug: string) => getRecommended([slug], REVALIDATE).catch(() => null);

// ---- the Journal: posts written by the owner and managers (see the backend's /site/admin page) ----
export type JournalCard = {
  slug: string;
  title: string;
  summary: string;
  date: string; // YYYY-MM-DD
  tags: string[];
  cover_url: string | null;
  cover_alt: string | null;
  minutes: number;
};
export type JournalEntry = JournalCard & { body: string }; // body is Markdown

let lastJournal: JournalCard[] | null = null;
const lastEntries = new Map<string, JournalEntry>();

/**
 * Published posts from the shop's server. Unlike the catalogue this never answers "none" for a server that cannot be
 * reached: with no last good copy it throws, so Next keeps the page it already has (the server stops every night).
 * Only a build with no server goes on without them, showing the posts that are files in this repository.
 */
export async function getJournal(): Promise<JournalCard[]> {
  try {
    const all: JournalCard[] = [];
    // ponytail: the newest 200 posts; page the Journal when there are more
    for (let offset = 0; offset < PAGE * 4; offset += PAGE) {
      const page = await request<JournalCard[]>(`/public/journal?limit=${PAGE}&offset=${offset}`, REVALIDATE);
      all.push(...page);
      if (page.length < PAGE) break;
    }
    lastJournal = all;
    return all;
  } catch (err) {
    if (lastJournal) return lastJournal;
    if (process.env.NEXT_PHASE === "phase-production-build") return [];
    throw err;
  }
}

/** One post; null only when the server says it is not on the website. */
export const getJournalEntry = (slug: string) => oneOrLastGood(lastEntries, slug, `/public/journal/${encodeURIComponent(slug)}`);

// ---- browser side: always fresh ----
const NO_STORE = { cache: "no-store" } as const;
const JSON_POST = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
  ...NO_STORE,
});

export const checkDelivery = (pincode: string) =>
  request<{ pincode: string; serviceable: boolean }>(`/public/delivery-check?pincode=${encodeURIComponent(pincode)}`, NO_STORE);

export type PaymentInfo = {
  accepts: string[]; // "cash", "upi"
  upi_id: string | null;
  payee_name: string | null;
  phone: string | null;
  steps: string;
};
export const getPaymentInfo = () => request<PaymentInfo>("/public/payment-info", NO_STORE);

export type CheckoutInput = {
  name: string;
  phone: string;
  email?: string;
  address: string;
  town: string;
  pincode: string;
  note?: string;
  pay_option: "advance_upi" | "on_delivery";
  items: { slug: string; quantity: number }[];
};
export const placeOrder = (input: CheckoutInput) => request<PublicOrder>("/public/checkout", JSON_POST(input));

export type EnquiryInput = {
  name: string;
  phone: string;
  what: string;
  description: string;
  wood?: string;
  size?: string;
  budget?: string;
};
export const sendEnquiry = (input: EnquiryInput) => request<PublicOrder>("/public/enquiry", JSON_POST(input));

export const MAX_PHOTOS = 5;

/** Attach pictures to a request, one at a time. Returns how many did not go through. */
export async function sendEnquiryPhotos(orderNumber: string, phone: string, photos: File[]): Promise<number> {
  let failed = 0;
  for (const photo of photos.slice(0, MAX_PHOTOS)) {
    const body = new FormData();
    body.set("phone", phone);
    body.set("file", photo);
    try {
      await request(`/public/orders/${encodeURIComponent(orderNumber)}/photos`, { method: "POST", body, cache: "no-store" });
    } catch {
      failed++;
    }
  }
  return failed;
}

/** The phone goes in the query string only to the API (never into this site's URLs). */
export const trackOrder = (orderNumber: string, phone: string) =>
  request<PublicOrder>(`/public/orders/${encodeURIComponent(orderNumber.trim())}?phone=${encodeURIComponent(phone)}`, NO_STORE);

/** Authenticated URL for a workshop progress photo (requires matching phone query param). */
export const progressPhotoUrl = (photoUrl: string, phone: string) =>
  `${mediaUrl(photoUrl)}?phone=${encodeURIComponent(phone)}`;

// ---- paying online (Razorpay) ----
const orderPath = (orderNumber: string) => `/public/orders/${encodeURIComponent(orderNumber)}`;

export const startPayment = (orderNumber: string, phone: string, amount: string) =>
  request<PayStarted>(`${orderPath(orderNumber)}/pay`, JSON_POST({ phone, amount }));

/** The server checks with Razorpay before it records anything. */
export const confirmPayment = (orderNumber: string, body: { phone: string; gateway_order_id: string; payment_id: string; signature: string }) =>
  request<PublicOrder>(`${orderPath(orderNumber)}/pay/confirm`, JSON_POST(body));

// ---- newsletter (double opt-in: subscribe -> email link -> confirm) ----
export type NewsletterSource = "footer" | "journal" | "home";

/** Always answers the same way, so it never reveals who is already subscribed. `website` is a hidden spam trap and stays empty. */
export const subscribeNewsletter = (email: string, source: NewsletterSource, website = "") =>
  request<{ status: string }>("/public/newsletter/subscribe", JSON_POST({ email, source, website }));

export const confirmNewsletter = (token: string) => request<{ status: string }>("/public/newsletter/confirm", JSON_POST({ token }));

export const unsubscribeNewsletter = (token: string) => request<{ status: string }>("/public/newsletter/unsubscribe", JSON_POST({ token }));


// ---- customer comments (only customers with a confirmed order can send one; staff approve before it shows) ----
export type PublicComment = { name: string; place: string | null; piece: string | null; text: string };

/** Approved comments for the home page. An empty list when there are none or the backend cannot be reached. */
export async function getComments(): Promise<PublicComment[]> {
  try {
    return await request<PublicComment[]>("/public/comments", REVALIDATE);
  } catch {
    return [];
  }
}

export type CommentInput = {
  order_number: string;
  phone: string;
  display_name: string;
  place?: string;
  text: string;
  consent: boolean;
  website: string; // hidden spam trap, stays empty
};
export const sendComment = (input: CommentInput) => request<{ status: string }>("/public/comments", JSON_POST(input));


// ---- the line in the top bar (staff edit it; see the backend's /site/admin page) ----
export type Announcement = { message: string; link_url: string | null; link_label: string | null };

/** The announcement to show now, or null (none, switched off, outside its dates, or the backend cannot be reached). */
export async function getAnnouncement(): Promise<Announcement | null> {
  try {
    return await request<Announcement | null>("/public/announcement", REVALIDATE);
  } catch {
    return null;
  }
}


// ---- the feature banner on the home page (staff edit it at the backend's /site/admin page) ----
export type Banner = {
  headline: string;
  body: string | null;
  media_kind: "none" | "image" | "youtube" | "instagram";
  image_url: string | null;
  embed_url: string | null; // built by the server from a fixed template
  watch_url: string | null;
  button_url: string | null;
  button_label: string | null;
};

/** The banner to show now, or null (none, switched off, outside its dates, or the backend cannot be reached). */
export async function getBanner(): Promise<Banner | null> {
  try {
    return await request<Banner | null>("/public/banner", REVALIDATE);
  } catch {
    return null;
  }
}

// ---- words the owner changed on the website (desktop app, Website editor)
/** With `preview` (the key in the owner's preview link) unpublished drafts are included, and failures are not hidden. */
export async function getTexts(preview?: string): Promise<Record<string, string>> {
  if (preview) return request<Record<string, string>>(`/public/texts?preview=${encodeURIComponent(preview)}`, NO_STORE);
  try {
    return await request<Record<string, string>>("/public/texts", REVALIDATE);
  } catch {
    return {};
  }
}

export type ThemePresetId = "heritage" | "festive" | "modern" | "monochrome";

export type SiteTheme = {
  preset: ThemePresetId;
  accent_color: string;
  show_visitor_counter: boolean;
  show_live_clock: boolean;
  show_locations_map: boolean;
};

export type SiteSection = {
  id: string;
  label: string;
  enabled: boolean;
};

export type SiteCustomizer = {
  theme: SiteTheme;
  sections: SiteSection[];
};

export const DEFAULT_CUSTOMIZER: SiteCustomizer = {
  theme: {
    preset: "heritage",
    accent_color: "",
    show_visitor_counter: true,
    show_live_clock: true,
    show_locations_map: true,
  },
  sections: [
    { id: "hero", label: "Hero Banner & Search", enabled: true },
    { id: "feature_banner", label: "Feature / Video Banner", enabled: true },
    { id: "trust_strip", label: "Trust Points Strip", enabled: true },
    { id: "crafts", label: "Shop by Craft & Quick Filters", enabled: true },
    { id: "featured", label: "Featured Workshop Pieces", enabled: true },
    { id: "popular", label: "Popular & Ready-to-Ship", enabled: true },
    { id: "workshop", label: "Our Workshop & 1983 Story", enabled: true },
    { id: "testimonials", label: "Customer Reviews", enabled: true },
    { id: "how_it_works", label: "How an Order Works", enabled: true },
    { id: "newsletter", label: "Notes from the Workshop", enabled: true },
    { id: "cta_band", label: "Custom Design Call-to-Action", enabled: true },
  ],
};

export async function getCustomizer(preview?: string): Promise<SiteCustomizer> {
  try {
    const path = preview ? `/public/customizer?preview=${encodeURIComponent(preview)}` : "/public/customizer";
    const data = await request<SiteCustomizer>(path, preview ? NO_STORE : REVALIDATE);
    if (data?.theme && Array.isArray(data?.sections)) return data;
  } catch {
    // older backend or offline: fall back to built-in defaults
  }
  return DEFAULT_CUSTOMIZER;
}

export type PublicPage = {
  slug: string;
  title: string;
  subtitle: string;
  body: string;
  published: boolean;
  show_in_nav: boolean;
};

export async function getPublicPages(): Promise<PublicPage[]> {
  try {
    return (await request<PublicPage[]>("/public/pages", REVALIDATE)) ?? [];
  } catch {
    return [];
  }
}

export async function getPublicPage(slug: string): Promise<PublicPage | null> {
  try {
    return await request<PublicPage>(`/public/pages/${encodeURIComponent(slug)}`, REVALIDATE);
  } catch {
    return null;
  }
}

export type FormField = {
  id: string;
  label: string;
  field_type: "text" | "textarea" | "select";
  required: boolean;
  options: string[];
  enabled: boolean;
};

export async function getFormFields(): Promise<FormField[]> {
  try {
    return (await request<FormField[]>("/public/form-fields", REVALIDATE)) ?? [];
  } catch {
    return [];
  }
}

export type PromoValidation = {
  valid: boolean;
  code?: string;
  discount_type?: "percent" | "flat";
  value?: number;
  discount_amount: number;
  message: string;
};

export async function validatePromo(code: string, orderTotal: number): Promise<PromoValidation> {
  return request<PromoValidation>("/public/promos/validate", {
    method: "POST",
    body: JSON.stringify({ code, order_total: orderTotal }),
    cache: "no-store",
  });
}

export type PublicPlugins = {
  enable_custom_orders: boolean;
  enable_reviews: boolean;
  enable_whatsapp_button: boolean;
  enable_promo_codes: boolean;
};

export const DEFAULT_PLUGINS: PublicPlugins = {
  enable_custom_orders: true,
  enable_reviews: true,
  enable_whatsapp_button: true,
  enable_promo_codes: true,
};

export async function getPublicPlugins(): Promise<PublicPlugins> {
  try {
    const data = await request<PublicPlugins>("/public/plugins", REVALIDATE);
    if (typeof data?.enable_whatsapp_button === "boolean") return data;
  } catch {
    // fallback
  }
  return DEFAULT_PLUGINS;
}

// ---- visitor counts & store/workshop locations ----
export type PublicVisitors = { total_visitors: number; today_visitors: number };

export async function getVisitors(fresh = false): Promise<PublicVisitors | null> {
  try {
    return await request<PublicVisitors>("/public/visitors", fresh ? NO_STORE : REVALIDATE);
  } catch {
    return null;
  }
}

export type PublicLocation = {
  name: string;
  kind: "shop" | "plant" | string;
  state: string | null;
  latitude: number;
  longitude: number;
};

export async function getLocations(): Promise<PublicLocation[]> {
  try {
    return await request<PublicLocation[]>("/public/locations", REVALIDATE);
  } catch {
    return [];
  }
}

export type PublicDownload = {
  version: string;
  notes: string;
  file_name: string;
  size: number;
  sha256: string;
  download_url: string;
};

export type PublicDownloads = {
  desktop: PublicDownload | null;
  desktop_linux_deb?: PublicDownload | null;
  desktop_linux_tar?: PublicDownload | null;
  desktop_macos?: PublicDownload | null;
  mobile: PublicDownload | null;
};

export async function getDownloads(): Promise<PublicDownloads> {
  try {
    return await request<PublicDownloads>("/public/downloads", REVALIDATE);
  } catch {
    return {
      desktop: null,
      desktop_linux_deb: null,
      desktop_linux_tar: null,
      desktop_macos: null,
      mobile: null,
    };
  }
}

export const downloadAppUrl = (path: string) => `${API_URL}${path}`;
