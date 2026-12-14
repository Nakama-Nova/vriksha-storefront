import { describe, expect, it } from "vitest";
import { blocks, questions, say, stepLines } from "@/lib/words";

describe("words the owner changes", () => {
  it("shows the original until something is typed", () => {
    expect(say({}, "home.headline", "Original")).toBe("Original");
    expect(say({ "home.headline": "New" }, "home.headline", "Original")).toBe("New");
  });

  it("reads groups of lines", () => {
    expect(blocks("1978\nStart\nWords\n\n\nToday\nUs")).toEqual([["1978", "Start", "Words"], ["Today", "Us"]]);
    expect(blocks("")).toEqual([]);
  });

  it("reads steps and questions", () => {
    expect(stepLines("Choose: Pick a piece\n\n We call: At 10: sharp \nDone")).toEqual([
      ["Choose", "Pick a piece"],
      ["We call", "At 10: sharp"],
      ["Done", ""],
    ]);
    expect(questions("Do you deliver?\nYes,\nin town.\n\nNo answer here\n\nOpen Sunday?\nNo.")).toEqual([
      { q: "Do you deliver?", a: "Yes, in town." },
      { q: "Open Sunday?", a: "No." },
    ]);
  });
});
