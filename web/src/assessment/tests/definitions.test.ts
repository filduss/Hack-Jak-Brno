import { describe, expect, it } from "vitest";
import type { Role } from "../test-types";
import { ALL_TESTS } from "./registry";

const ROLES: Role[] = ["medical", "nonmedical", "administrative"];
const FORBIDDEN = /špatně|chyba|chybně|neúspěch/i;

describe("test definitions", () => {
  it("every test defines retry mode, valid copy, and mobile layout for area tests", () => {
    for (const t of ALL_TESTS) {
      expect(["reset", "keep", "none"]).toContain(t.retry);
      if (t.retry !== "none") expect(t.retryText, `${t.id} retryText`).toBeTypeOf("function");
      if (t.area !== 0) {
        expect(t.mobile?.component, `${t.id} mobile component`).toBeTypeOf("function");
      }
      for (let v = 0; v < t.variantCount; v++) {
        for (const r of ROLES) {
          const retry = t.retry === "none" ? "-" : t.retryText!(v, r).trim();
          const instr = t.instruction(v, r).trim();
          const help = t.help(v, r).trim();
          expect(retry.length, `${t.id} v${v} ${r} retryText`).toBeGreaterThan(0);
          expect(instr.length, `${t.id} v${v} ${r} instruction`).toBeGreaterThan(0);
          expect(instr.split(/\s+/).length, `${t.id} v${v} ${r} instruction words`).toBeLessThanOrEqual(20);
          for (const text of [retry, instr, help]) {
            expect(text, `${t.id} v${v} ${r}`).not.toMatch(FORBIDDEN);
          }
          if (t.mobile) {
            const mInstr = t.mobile.instruction?.(v, r).trim();
            const mHint = t.mobile.hint?.(v, r).trim();
            const mHelp = t.mobile.help?.(v, r).trim();
            const mRetry = t.mobile.retryText?.(v, r).trim();
            if (mInstr !== undefined) {
              expect(mInstr.length, `${t.id} v${v} ${r} mobile instruction`).toBeGreaterThan(0);
              expect(mInstr.split(/\s+/).length, `${t.id} v${v} ${r} mobile instruction words`).toBeLessThanOrEqual(20);
              expect(mInstr, `${t.id} v${v} ${r} mobile instruction`).not.toMatch(FORBIDDEN);
            }
            for (const text of [mHint, mHelp, mRetry]) {
              if (text !== undefined) {
                expect(text.length, `${t.id} v${v} ${r} mobile override`).toBeGreaterThan(0);
                expect(text, `${t.id} v${v} ${r} mobile override`).not.toMatch(FORBIDDEN);
              }
            }
          }
        }
      }
    }
  });
});
