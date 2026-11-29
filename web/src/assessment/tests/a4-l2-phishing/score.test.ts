import { describe, expect, it } from "vitest";
import { judge } from "../../engine/outcome";
import { VARIANTS } from "./variants";
import { initialState, score, type Part } from "./score";

const at = (picked: Part | null, v: number) => score({ ...initialState(), picked }, VARIANTS[v]);
const idx = (kind: "scam" | "legit") => VARIANTS.flatMap((v, i) => (v.kind === kind ? [i] : []));
const PARTS: Part[] = ["sender", "link", "subject", "date", "body", "signature", "ok"];

describe("A4-L2 score", () => {
  it("has 2 scam and 2 legitimate variants, each with a link", () => {
    expect(idx("scam")).toHaveLength(2);
    expect(idx("legit")).toHaveLength(2);
    for (const v of VARIANTS) expect(v.link.url).toBeTruthy();
  });
  it("scam: the sender alone or the link alone is enough", () => {
    for (const i of idx("scam")) {
      expect(judge(at("sender", i))).toBe("solved");
      expect(judge(at("link", i))).toBe("solved");
    }
  });
  it("legit: only the okay button solves it", () => {
    for (const i of idx("legit")) for (const p of PARTS) expect(at(p, i).score).toBe(p === "ok" ? 1 : 0);
  });
  it("scam: the okay button or any other part scores 0, never critical", () => {
    for (const i of idx("scam"))
      for (const p of PARTS.filter((x) => x !== "sender" && x !== "link")) {
        const r = at(p, i);
        expect(r.score).toBe(0);
        expect(r.criticalError).toBeFalsy();
      }
  });
  it("no pick → 0", () => {
    for (let i = 0; i < VARIANTS.length; i++) expect(at(null, i).score).toBe(0);
  });
  // The clue is "not the hospital's domain". The mock never navigates (no href), so the made-up
  // look-alike domains (nys.xy, xy.io) are safe; what must hold is that no scam sits on fnbrno.cz.
  it("scams come from outside fnbrno.cz; legit e-mails stay on fnbrno.cz", () => {
    for (const v of VARIANTS) {
      const host = new URL(v.link.url).hostname;
      if (v.kind === "scam") {
        expect(v.fromAddress.endsWith("fnbrno.cz")).toBe(false);
        expect(host.endsWith("fnbrno.cz")).toBe(false);
      } else {
        expect(v.fromAddress.endsWith("@fnbrno.cz")).toBe(true);
        expect(host.endsWith("fnbrno.cz")).toBe(true);
        expect(v.link.url.startsWith("https://")).toBe(true);
      }
    }
  });
});
