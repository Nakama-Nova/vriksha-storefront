import { describe, expect, it } from "vitest";
import { translate, WORDS } from "@/lib/i18n";

describe("translate", () => {
  it("fills in blanks, and reads them back out of a line already built", () => {
    expect(translate("hi", "To order in our workshop, about 10 days")).toContain("10 दिन");
    expect(translate("te", "Measures 7 ft × 5 ft.")).toContain("7 ft × 5 ft");
    expect(translate("ta", "Words the owner typed")).toBe("Words the owner typed");
    expect(translate("en", "Measures 7 ft.")).toBe("Measures 7 ft.");
  });
  it("keeps every blank in every language", () => {
    for (const [key, texts] of Object.entries(WORDS))
      for (const text of texts) expect(text.match(/\{\w+\}/g)?.sort() ?? [], key).toEqual(key.match(/\{\w+\}/g)?.sort() ?? []);
  });
});
