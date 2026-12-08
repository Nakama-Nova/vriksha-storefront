import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("search engine addresses", () => {
  it("the root layout sets no canonical address (every page without its own would inherit it)", () => {
    expect(readFileSync("app/layout.tsx", "utf8")).not.toMatch(/canonical/);
  });

  it.each(["", "shop", "custom", "journal", "about", "contact", "faq", "delivery", "refunds", "privacy", "terms", "cookies"])(
    "/%s names itself as its canonical address",
    (route) => {
      const source = readFileSync(`app/${route ? `${route}/` : ""}page.tsx`, "utf8");
      expect(source).toContain(`canonical: "/${route}"`);
    },
  );
});
