import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { Role } from "../test-types";
import { ALL_TESTS } from "./registry";
import { WRONG_ACTIONS_BY_TEST } from "./wrong-actions";

const ROLES: Role[] = ["medical", "nonmedical", "administrative"];
const FORBIDDEN = /špatně|chyba|chybně|neúspěch/i;
const HERE = dirname(fileURLToPath(import.meta.url));

/** Test id → its folder, e.g. "A1-L1-move-file" → "a1-l1-move-file". */
const folderOf = (id: string) => join(HERE, id.toLowerCase());

describe("test definitions", () => {
  it("every test has valid copy and a mobile layout for area tests", () => {
    for (const t of ALL_TESTS) {
      if (t.area !== 0) {
        expect(t.mobile?.component, `${t.id} mobile component`).toBeTypeOf("function");
      }
      for (let v = 0; v < t.variantCount; v++) {
        for (const r of ROLES) {
          const instr = t.instruction(v, r).trim();
          expect(instr.length, `${t.id} v${v} ${r} instruction`).toBeGreaterThan(0);
          expect(instr.split(/\s+/).length, `${t.id} v${v} ${r} instruction words`).toBeLessThanOrEqual(20);
          expect(instr, `${t.id} v${v} ${r}`).not.toMatch(FORBIDDEN);
          if (t.mobile) {
            const mInstr = t.mobile.instruction?.(v, r).trim();
            const mHint = t.mobile.hint?.(v, r).trim();
            if (mInstr !== undefined) {
              expect(mInstr.length, `${t.id} v${v} ${r} mobile instruction`).toBeGreaterThan(0);
              expect(mInstr.split(/\s+/).length, `${t.id} v${v} ${r} mobile instruction words`).toBeLessThanOrEqual(20);
              expect(mInstr, `${t.id} v${v} ${r} mobile instruction`).not.toMatch(FORBIDDEN);
            }
            if (mHint !== undefined) {
              expect(mHint.length, `${t.id} v${v} ${r} mobile hint`).toBeGreaterThan(0);
              expect(mHint, `${t.id} v${v} ${r} mobile hint`).not.toMatch(FORBIDDEN);
            }
          }
        }
      }
    }
  });

  it("every area test lists its marked wrong buttons, and the results know them", () => {
    for (const t of ALL_TESTS.filter((x) => x.area !== 0)) {
      expect(WRONG_ACTIONS_BY_TEST[t.id], `${t.id} in wrong-actions.ts`).toBe(t.wrongActions);
      for (const [key, sentence] of Object.entries(t.wrongActions)) {
        expect(sentence.trim().length, `${t.id} ${key}`).toBeGreaterThan(0);
        expect(sentence, `${t.id} ${key}`).not.toMatch(FORBIDDEN);
      }
    }
  });

  it("every marked wrong button is wired: fail(<key>) appears in the test's components", () => {
    for (const t of ALL_TESTS.filter((x) => x.area !== 0)) {
      const dir = folderOf(t.id);
      const src = ["Component.tsx", "MobileComponent.tsx"]
        .map((f) => join(dir, f))
        .filter(existsSync)
        .map((p) => readFileSync(p, "utf8"))
        .join("\n");
      for (const key of Object.keys(t.wrongActions)) {
        // Either a literal fail("key") call, or the key passed through a typed WrongAction value.
        const wired = src.includes(`fail("${key}"`) || (src.includes("fail(") && src.includes(`"${key}"`));
        expect(wired, `${t.id}: ${key} is never passed to fail()`).toBe(true);
      }
    }
  });
});
