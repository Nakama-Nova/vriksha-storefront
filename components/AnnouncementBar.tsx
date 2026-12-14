import { T } from "@/components/T";
import Link from "next/link";
import { getAnnouncement } from "@/lib/api";
import { getSite } from "@/lib/settings";

/**
 * The bar at the very top of every page. Staff can set a message (an offer, festival hours...) with an optional link and
 * dates; with none showing it keeps the usual line about how ordering works.
 */
export async function AnnouncementBar() {
  const [a, { shop, announcement }] = await Promise.all([getAnnouncement(), getSite()]);
  const link = a?.link_url ? (a.link_url.startsWith("/") ? <Link href={a.link_url}><T k={a.link_label || "Learn more"} /></Link> : <a href={a.link_url} rel="noopener noreferrer"><T k={a.link_label || "Learn more"} /></a>) : null;
  return (
    <div className="announce">
      {a ? (
        <>
          {a.message}
          {link && <> · {link}</>}
        </>
      ) : (
        <T k={announcement} />
      )}
      {shop.phone && (
        <>
          {" "}
          · <a href={`tel:${shop.phone.replace(/\s/g, "")}`}><T k="Call" />{" "}{shop.phone}</a>
        </>
      )}
    </div>
  );
}
