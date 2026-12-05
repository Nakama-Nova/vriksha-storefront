import Link from "next/link";
import Markdown from "react-markdown";
import { mediaUrl } from "@/lib/api";

const SITE_PATH = /^\/(?![/\\])/; // a page of this site: one slash, not //other.host

/**
 * The text of a post written on the backend's /site/admin page. react-markdown never runs raw HTML; links and
 * pictures are checked again here, so nothing depends on the server having refused them.
 */
export function JournalBody({ text }: { text: string }) {
  return (
    <Markdown
      skipHtml
      components={{
        h1: "h2", // the title is the page's only top heading
        a: ({ href = "", children }) =>
          SITE_PATH.test(href) ? (
            <Link href={href}>{children}</Link>
          ) : href.startsWith("https://") ? (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ) : (
            <>{children}</>
          ),
        img: ({ src, alt }) =>
          typeof src === "string" && src.startsWith("/media/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mediaUrl(src)} alt={alt ?? ""} loading="lazy" decoding="async" />
          ) : null,
      }}
    >
      {text}
    </Markdown>
  );
}
