import { describe, expect, it } from "vitest";
import type { Role } from "../test-types";
import { ALL_TESTS } from "./registry";

const ROLES: Role[] = ["medical", "nonmedical", "administrative"];
const FORBIDDEN = /špatně|chyba|chybně|neúspěch/i;

describe("test definitions", () => {
  it("every test defines retry mode and non-empty retryText for all variants and roles", () => {
    for (const t of ALL_TESTS) {
      expect(["reset", "keep"]).toContain(t.retry);
      for (let v = 0; v < t.variantCount; v++) {
        for (const r of ROLES) {
          const retry = t.retryText(v, r).trim();
          const instr = t.instruction(v, r).trim();
          const help = t.help(v, r).trim();
          expect(retry.length, `${t.id} v${v} ${r} retryText`).toBeGreaterThan(0);
          expect(instr.length, `${t.id} v${v} ${r} instruction`).toBeGreaterThan(0);
          expect(instr.split(/\s+/).length, `${t.id} v${v} ${r} instruction words`).toBeLessThanOrEqual(25);
          for (const text of [retry, instr, help]) {
            expect(text, `${t.id} v${v} ${r}`).not.toMatch(FORBIDDEN);
          }
        }
      }
    }
  });
});
