// What the owner and managers fill in under "Shop settings" in the staff app. The values in lib/legal.ts and
// lib/config.ts are only the fallback: for a blank field, or while the shop's server cannot be reached.

import { request } from "./api";
import { WHATSAPP } from "./config";
import { POLICY, SHOP } from "./legal";

/** GET /public/settings. */
type Saved = {
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  gst_registered: boolean;
  whatsapp: string | null;
  min_online_payment: number;
  report_within_hours: number;
  refund_within_days: number;
  privacy_reply_days: number;
  policy_updated: string | null; // YYYY-MM-DD
  announcement_default: string | null;
  trust_points: { title: string; text: string }[] | null;
};

export const USUAL_LINE = "Made to order in our own workshop · Nothing to pay online until we call you";

const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** The later of the date written with the pages and the day the numbers were last changed. */
const updatedOn = (saved: string | null) => (saved && Date.parse(saved) > Date.parse(`${POLICY.updated} UTC`) ? longDate.format(new Date(saved)) : POLICY.updated);

function merged(s: Saved | null) {
  return {
    shop: {
      name: s?.name || SHOP.name,
      email: s?.email || SHOP.email,
      phone: s?.phone || SHOP.phone,
      address: s?.address || SHOP.address,
      gstRegistered: s?.gst_registered ?? SHOP.gstRegistered,
    },
    policy: {
      updated: updatedOn(s?.policy_updated ?? null),
      reportWithinHours: s?.report_within_hours ?? POLICY.reportWithinHours,
      refundWithinDays: s?.refund_within_days ?? POLICY.refundWithinDays,
      privacyReplyDays: s?.privacy_reply_days ?? POLICY.privacyReplyDays,
    },
    whatsapp: s?.whatsapp || WHATSAPP,
    minOnlinePayment: s?.min_online_payment ?? 100,
    announcement: s?.announcement_default || USUAL_LINE,
    trustPoints: s?.trust_points ?? null,
  };
}

export type Site = ReturnType<typeof merged>;

let last: Saved | null = null;

export async function getSite(): Promise<Site> {
  try {
    const s = await request<Saved>("/public/settings", { next: { revalidate: 60 } });
    if (typeof s?.report_within_hours === "number") last = s;
  } catch {
    // unreachable, or an older server without this address: the last good answer, else the built-in words
  }
  return merged(last);
}
