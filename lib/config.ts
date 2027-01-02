// All values come from environment variables (see .env.example).
// NEXT_PUBLIC_* are readable in the browser.

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP ?? "919966913962").replace(/\D/g, "");
export const PHONE = process.env.NEXT_PUBLIC_PHONE ?? "+91 63026 72993";
export const RAMESH_PHONE = process.env.NEXT_PUBLIC_RAMESH_PHONE ?? "+91 79930 61820";
export const UPI_ID = process.env.NEXT_PUBLIC_UPI_ID ?? "";
/** Google OAuth web client ID (public). Empty: no "Continue with Google" button. */
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "371889987519-vvbbh58c2luh9om9v3nj2pq7adbkvv41.apps.googleusercontent.com";

export const INSTAGRAM_URL = process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "https://www.instagram.com/vriksha.studios/";
export const FACEBOOK_URL = process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "https://www.facebook.com/profile.php?id=61596573644334";

/** wa.me link, or null until the shop's WhatsApp number is configured. */
export function whatsappUrl(text: string, number = WHATSAPP): string | null {
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : null;
}
