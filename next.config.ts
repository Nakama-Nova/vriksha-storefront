import createMDX from "@next/mdx";
import type { NextConfig } from "next";

// The scaffold turns on Cache Components. A small shop site does not need it:
// pages revalidate with plain fetch caching instead (see lib/api.ts).

// ---- Security headers (sent on every page) -------------------------------------------------
//
// The Content-Security-Policy tells the browser where this site may load scripts, images and data
// from. It has no nonces on purpose: a nonce forces every page to be rendered on each request, which
// would throw away the caching the shop relies on (see node_modules/next/dist/docs/01-app/02-guides/
// content-security-policy.md, "Without Nonces"). So inline scripts are allowed ('unsafe-inline': Next.js
// itself needs them), and the policy still blocks framing, plugins, a changed <base>, forms posting
// elsewhere, and any script, image or request to a place not listed here.
//
// What the site really loads from outside itself:
//  - the shop's backend (NEXT_PUBLIC_API_URL): product photos and 3D models, and every API call
//  - unpkg.com: the <model-viewer> script, only when someone opens a 3D view (components/ProductGallery.tsx)
//  - gstatic.com: decoders <model-viewer> fetches for compressed 3D models
//  - razorpay.com: the payment window, only when someone presses Pay on an order (components/PayOnline.tsx)
// Fonts are served from this site (next/font). If you add a new outside service, add it here too.
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");
const apiOrigin = (() => {
  try {
    return new URL(API_URL).origin;
  } catch {
    return "";
  }
})();

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://unpkg.com https://checkout.razorpay.com https://accounts.google.com/gsi/client",
  "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
  `img-src 'self' data: blob: ${apiOrigin}`,
  "font-src 'self' data:",
  `connect-src 'self' data: blob: ${apiOrigin} https://www.gstatic.com https://api.razorpay.com https://lumberjack.razorpay.com https://accounts.google.com/gsi/`,
  // Video players for the home banner. Their frames are only created after a visitor presses play (components/BannerMedia.tsx).
  "frame-src https://www.youtube-nocookie.com https://www.instagram.com https://api.razorpay.com https://checkout.razorpay.com https://accounts.google.com/gsi/",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
]
  .join("; ")
  .replace(/\s{2,}/g, " ");

const isDev = process.env.NODE_ENV === "development";

const securityHeaders = [
  // `next dev` needs eval and websockets for hot reload, so the policy is only sent in production builds.
  ...(isDev ? [] : [{ key: "Content-Security-Policy", value: csp }]),
  // Only ever use https for two years. (Vercel already sends the same value; kept here so a move to
  // another host keeps it. No includeSubDomains or preload: api.* and other subdomains are managed apart.)
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  // Never show this site inside another site's frame (clickjacking). Older browsers use this; CSP frame-ancestors covers the rest.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The camera and spatial tracking are only for "view in your room" on a 3D piece; nothing else is allowed.
  { key: "Permissions-Policy", value: "camera=(self), xr-spatial-tracking=(self), microphone=(), geolocation=(), payment=(self \"https://api.razorpay.com\"), usb=()" },
];

// ---- Product photos -------------------------------------------------------------------------
// Photos come from the shop's backend (/media/...). Staff upload full-size PNGs of about 1 MB, so
// next/image resizes them and sends WebP (see components/Photo.tsx). Only that one host and path may be
// optimised: anything else answers 400, so the optimiser cannot be used on other people's images.
// The backend names each photo by its content hash and caches it for a year, so the optimised copies
// are cached just as long, and a replaced photo (a new name) is picked up straight away.
const imageHost = (() => {
  try {
    const u = new URL(API_URL);
    return { protocol: u.protocol.replace(":", "") as "http" | "https", hostname: u.hostname, port: u.port };
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  poweredByHeader: false, // do not announce the framework
  images: {
    remotePatterns: imageHost ? [{ ...imageHost, pathname: "/media/**", search: "" }] : [],
    // Next refuses to optimise images from private addresses (a safety rule against internal probing). Local
    // development talks to http://127.0.0.1:8000, so allow it there only, never in a production build.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

// Journal posts are .mdx files in content/journal (see lib/journal.ts).
const withMDX = createMDX({});

export default withMDX(nextConfig);
