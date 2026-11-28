import { describe, expect, it } from "vitest";
import { followupBand } from "./followup";

describe("followupBand", () => {
  it("is middle when nothing was measured", () => {
    expect(followupBand({})).toBe("middle");
  });

  it("is support when at least half of the areas are low", () => {
    expect(followupBand({ 1: "below_basic", 2: "basic", 3: "advanced", 4: "advanced" })).toBe("support");
    expect(followupBand({ 1: "basic", 2: "basic", 3: "intermediate", 4: "advanced", 5: "advanced" })).toBe("middle");
    expect(followupBand({ 1: "basic", 2: "basic", 3: "basic", 4: "advanced", 5: "advanced" })).toBe("support");
  });

  it("is share when every area is intermediate+ and two are advanced+", () => {
    expect(
      followupBand({ 1: "intermediate", 2: "advanced", 3: "highly_advanced", 4: "intermediate", 5: "intermediate" }),
    ).toBe("share");
  });

  it("is middle when everything is intermediate", () => {
    expect(followupBand({ 1: "intermediate", 2: "intermediate", 3: "intermediate" })).toBe("middle");
  });

  it("is middle when one area is low among strong ones", () => {
    expect(followupBand({ 1: "below_basic", 2: "advanced", 3: "advanced", 4: "advanced", 5: "advanced" })).toBe(
      "middle",
    );
  });

  it("needs two advanced areas for share", () => {
    expect(followupBand({ 1: "advanced", 2: "intermediate", 3: "intermediate" })).toBe("middle");
  });
});
