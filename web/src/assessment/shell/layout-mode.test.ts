import { describe, expect, it } from "vitest";
import { detectLayout, MOBILE_QUERY } from "./layout-mode";

describe("detectLayout", () => {
  it("picks mobile when MOBILE_QUERY matches and desktop otherwise", () => {
    expect(detectLayout((q) => q === MOBILE_QUERY)).toBe("mobile");
    expect(detectLayout(() => false)).toBe("desktop");
  });
});

