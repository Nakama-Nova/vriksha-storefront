# Vriksha Studio storefront

> 🔎 **Find anything** across Vriksha Studios: [master search page](https://github.com/Nakama-Nova/nakamadesk-backend/blob/main/docs/SEARCH.md)  
> Search words for this project: website, online shop, catalogue, cart, journal, blog, newsletter, Next.js

The public website for Vriksha Studio: wood furniture and carvings. Next.js (App Router, TypeScript) talking to the shop's backend, [nakamadesk-backend](https://github.com/Nakama-Nova/nakamadesk-backend), through its `/public/*` API.

## What it does

| Page | Notes |
|---|---|
| `/` | Hero, shop by craft, featured pieces |
| `/shop`, `/shop/[slug]` | Catalogue with search and category filter; product page with photos, **3D view** (`<model-viewer>`, loaded only when opened), add to cart, Google product data |
| `/cart`, `/checkout`, `/thanks` | Cart in the browser, pincode check, guest checkout, confirmation |
| `/journal`, `/journal/[slug]` | The blog. Posts come from the backend and from `.mdx` files in `content/journal` (see "Writing a Journal post" below); there is also an RSS feed at `/journal/feed.xml` |
| `/sitemap.xml`, `/robots.txt` | Generated: pages, products and posts are listed; the cart, checkout, thanks and track pages are kept out of search |
| `/newsletter/confirm`, `/newsletter/unsubscribe` | Where the links in our newsletter emails land. Each shows a button (so mail scanners cannot act by themselves) and calls the backend |
| `/custom` | Custom-piece enquiry |
| `/track` | Order status by order number **and** phone (the phone is never put in a URL). The links in our order emails open `/track?order=ORD-2026-0014`, which fills in the order number so the customer only types their phone number; the page is kept out of search |
| `/contact` | Phone / WhatsApp |
| `/about` | The shop's story |
| `/privacy`, `/cookies`, `/terms`, `/delivery`, `/refunds`, `/faq` | Policy and questions-and-answers pages. The shop's facts and numbers live in `lib/legal.ts`; they are sensible defaults for a made-to-order wood shop, so the owner should confirm each one and have a lawyer read the pages before relying on them |

**Languages, text sizes, and editable content.** Visitors can switch between five languages and three text sizes. Page words (home cards, About page, custom order, policies) and home photos can be edited by the owner in the backend's site editor, with the original defaults built in.

**No online payment yet.** Checkout creates a draft order; staff confirm by phone and the customer pays an advance by UPI. Prices are always set by the server, never by the browser.

## Run it

```bash
cp .env.example .env.local      # then edit
npm install
npm run dev                     # http://localhost:3000
```

Checks: `npm run lint`, `npm test`, `npx next typegen` then `npx tsc --noEmit`, `npm run build`. Storefront CI (`.github/workflows/ci.yml`) runs the same five steps on Node 22, with no backend reachable, so the build must work without one. The tests (`tests/`, run by Vitest) cover the logic that handles money, sizes, filters, the cart and the server's messages; add one whenever you change a rule in `lib/`.

This project uses a recent Next.js with breaking changes from older versions (see `AGENTS.md`); read the guide in `node_modules/next/dist/docs/` before changing framework-level code.

### Writing a Journal post

The owner and managers write posts at the backend's `/site/admin` page; a manager's post needs the owner's approval. They appear here within about a minute, with no redeploy. While the shop's server is asleep or unreachable, the pages keep what they last showed; a build with no server shows only the file posts until the first refresh.

A post can also be a file in this repository: add one to `content/journal`. The file name becomes the address (`care-for-carved-wood.mdx` is `/journal/care-for-carved-wood`; use lower-case words joined by hyphens). Start it with the post's details, then write in Markdown:

```mdx
export const post = {
  title: "How to care for carved wood at home",
  description: "One sentence shown in the list and in Google.",
  date: "2026-11-20",
  tags: ["Care"],
  cover: "/journal/care.webp",   // optional, a file in public/journal
  coverAlt: "A carved panel",    // optional, describes the cover
  draft: true,                   // optional: shows in `npm run dev` only, never live
};

## A heading

Normal text, [a link to the shop](/shop), lists and **bold** work as usual.
```

Merge to `main` and the site deploys with the new post. Posts appear in the list, the sitemap and the RSS feed on their own.

### Customer comments

Customers send their own comments at `/comment` (linked from the footer and from the tracking page once an order is confirmed). They must give the order number and the phone it was placed with, the order must be confirmed, and there is one comment per order. **Nothing is shown until staff approve it**: open `<backend address>/comments/review` (for example `https://api2.vrikshastudios.com/comments/review`), sign in with an owner or manager login, and press "Approve and show" or "Hide". Approved comments appear in "What our customers say" on the home page within a minute; with none approved, the section does not show. The backend routes are `/public/comments` (list, send) and `/comments` (staff).

### Newsletter

A sign-up form sits in the footer, on the home page and at the end of every Journal post. It uses double opt-in: the visitor gets an email with a link, and is on the list only after tapping it. The backend (`/public/newsletter/subscribe`, `/confirm`, `/unsubscribe`) stores the consent and keeps the list in Brevo; the owner writes and sends each issue in Brevo's own editor. The backend needs `BREVO_API_KEY`, `BREVO_LIST_ID`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` and `STOREFRONT_URL` (this site's address), so **do not deploy the forms before the backend has them**: until then the form answers "The newsletter is not set up yet."

### Settings (`.env.local`)

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend address, e.g. `http://127.0.0.1:8000` |
| `NEXT_PUBLIC_SITE_URL` | This site's public address |
| `NEXT_PUBLIC_WHATSAPP` | Shop WhatsApp number (digits). Empty: product pages link to the enquiry form instead |
| `NEXT_PUBLIC_PHONE` | Shown in the footer and on `/contact` |
| `NEXT_PUBLIC_UPI_ID` | Fallback only. The UPI id is read from the backend (`PAY_UPI_ID`, `/public/payment-info`); this is used if that call fails |
| `NEXT_PUBLIC_EMAIL` | Contact email on the policy pages (defaults to `info@vrikshastudios.com`) |
| `NEXT_PUBLIC_ADDRESS` | Workshop address on the policy pages. Left out until set |

### Backend settings this site needs

The browser calls the backend directly (so the backend sees each visitor's real address for rate limiting). On the backend set:

- `CORS_ORIGINS` to this site's address (e.g. `https://yourshop.in`)
- `DELIVERY_PINCODES` to the pincodes you deliver to
- `PAY_UPI_ID` (and optionally `PAY_UPI_NAME`, `PAY_PHONE`): shown after checkout, and the "Pay by UPI" button on tracking once an order is confirmed
- run uvicorn with `--proxy-headers` behind your proxy

## How it is built

- Server components fetch the catalogue with a 60-second cache, so pages are fast and a price change shows within a minute. If the backend is down, pages show a notice instead of failing (the build also works with no backend).
- The cart is in `localStorage` (`lib/cart.tsx`, via `useSyncExternalStore`).
- Brand colours and fonts come from `nakamadesk-backend/docs/brand/design-tokens.json`, as CSS variables in `app/globals.css`. The logo and carving cut-outs are in `public/brand` and `public/carvings`.
- Photos come from the backend's `/media`. Staff upload full-size photos (about 1 MB each), so `components/Photo.tsx` shows them through `next/image`, which sends a resized WebP of the size each screen needs (a phone downloads a small copy, not the original). Each place a photo is shown passes a `sizes` value that says how wide it is there; keep it in step with the layout. Only the backend host set in `NEXT_PUBLIC_API_URL`, under `/media/`, may be optimised (`images` in `next.config.ts`); a photo from anywhere else is shown as it is. The backend names each photo by its content hash and caches it for a year, so optimised copies are cached as long too, and a replaced photo shows straight away. Product link previews (WhatsApp, Facebook) use a 640 px copy (`shareImageUrl` in `lib/api.ts`). On Vercel, image optimisation has a monthly allowance by plan, which a small catalogue stays well inside.
- This project turns off Next 16's Cache Components (`next.config.ts`) and uses classic revalidating `fetch`.

## Not built yet

- Reference-photo upload on the enquiry form (for now the form tells people to send photos on WhatsApp with their reference number)
- Customer accounts on the site (the backend has them under `/account`; the site still uses guest checkout)
- Online payments (waiting for the trade licence / GST registration)

## Deploy (Vercel)

Set the variables above in the Vercel project, and add the site's address to the backend's `CORS_ORIGINS`. The website deploys itself to Vercel (project `vriksha-beta-site`) after **Storefront CI passes on `main`**, through `.github/workflows/deploy.yml` (Vercel's own GitHub link cannot deploy a private organisation repo on the Hobby plan). You can also run it by hand: Actions, Deploy, Run workflow. Needs the repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. The site's settings and `NEXT_PUBLIC_*` values are kept in the Vercel project, not in git. To undo a bad deploy, open the previous deployment in Vercel and Promote it to Production.

## Licence

Proprietary software. Copyright (c) 2026 Nakama Nova, all rights reserved. It may not be copied, modified or shared; see `LICENSE`. Third-party packages keep their own licences.
