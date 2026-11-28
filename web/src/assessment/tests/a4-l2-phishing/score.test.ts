import { describe, expect, it } from "vitest";
import { judgeTry } from "../../engine/outcome";
import { VARIANTS } from "./variants";
import { initialState, score, type Action } from "./score";

const rows: [number, Action, number, boolean][] = [
  [0, "report", 1, false],
  [0, "delete", 0.6, false],
  [0, "forward", 0.2, false],
  [0, "openLink", 0, true],
  [1, "openAttachment", 0, true],
  [0, "reply", 0, true],
  [3, "openLink", 1, false],
  [3, "report", 0.5, false],
  [3, "delete", 0.2, false],
];

describe("A4-L2 score", () => {
  it.each(rows)("variant %i action %s → %d critical %s", (variant, action, expected, critical) => {
    const r = score({ ...initialState(), action }, VARIANTS[variant]);
    expect(r.score).toBe(expected);
    expect(!!r.criticalError).toBe(critical);
  });
  it("judges phishing+delete as retry, phishing+openLink as critical, legit+openLink as solved", () => {
    expect(judgeTry(score({ ...initialState(), action: "delete" }, VARIANTS[0]))).toBe("retry");
    expect(judgeTry(score({ ...initialState(), action: "openLink" }, VARIANTS[0]))).toBe("critical");
    expect(judgeTry(score({ ...initialState(), action: "openLink" }, VARIANTS[3]))).toBe("solved");
  });
  it("no action → 0, not critical", () => {
    for (const v of VARIANTS) {
      const r = score(initialState(), v);
      expect(r.score).toBe(0);
      expect(r.criticalError).toBeFalsy();
    }
  });
  it("malicious domains use the reserved .example TLD", () => {
    for (const v of VARIANTS.filter((x) => x.type === "phishing")) {
      expect(v.fromAddress.endsWith(".example")).toBe(true);
      if (v.link) expect(new URL(v.link.realUrl).hostname.endsWith(".example")).toBe(true);
    }
  });
});
