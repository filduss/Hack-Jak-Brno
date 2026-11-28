import { describe, expect, it } from "vitest";
import { areaReasonCs, explainTask, measureTask, RULES_CS, stepNoteCs, type DetailRecord } from "./result-detail";
import { buildResultFeedback } from "./result-feedback";
import { scoreAreasDetailed } from "./scoring";
import { CATALOGUE } from "./tests/catalogue";
import type { Role } from "./test-types";

// Every test's own variants + initialState + score: realistic reports of an untouched task.
const modules = import.meta.glob<{
  VARIANTS?: unknown[];
  CLINICAL?: unknown[];
  getVariant?: (v: number, r: Role) => unknown;
}>("./tests/a*/variants.ts", { eager: true });
const scorers = import.meta.glob<{
  initialState: (v: unknown) => unknown;
  score: (s: unknown, v: unknown) => { score: number; criticalError?: boolean; details: Record<string, unknown> };
}>("./tests/a*/score.ts", { eager: true });

const SHAMING = ["špatně", "chyba", "chybn", "neúspěch", "selhal", "nezvládl"];

function untouchedRecords(): DetailRecord[] {
  const out: DetailRecord[] = [];
  for (const t of CATALOGUE) {
    const dir = `./tests/${t.id.toLowerCase()}`;
    const vm = modules[`${dir}/variants.ts`];
    const sm = scorers[`${dir}/score.ts`];
    const count = (vm.VARIANTS ?? vm.CLINICAL ?? []).length;
    for (let variant = 0; variant < count; variant++)
      for (const role of ["medical", "administrative"] as Role[]) {
        const v = vm.getVariant ? vm.getVariant(variant, role) : vm.VARIANTS![variant];
        const rep = sm.score(sm.initialState(v), v);
        out.push({
          testId: t.id,
          variant,
          role,
          rawScore: rep.score,
          score: rep.score,
          criticalError: !!rep.criticalError,
          outcome: "fail",
          durationMs: 30_000,
          timedOut: true,
          helpUsed: true,
          passTimeMs: 20_000,
          timeLimitMs: 30_000,
          details: rep.details,
        });
      }
  }
  return out;
}

describe("explainTask", () => {
  const records = untouchedRecords();

  it("explains every catalogue test in every variant", () => {
    expect(new Set(records.map((r) => r.testId)).size).toBe(CATALOGUE.length);
    for (const r of records) expect(explainTask(r).length, `${r.testId} #${r.variant}`).toBeGreaterThan(0);
  });

  it("never uses shaming words", () => {
    const text = [...RULES_CS, ...records.flatMap((r) => [...explainTask(r), ...measureTask(r)].map((c) => c.textCs))]
      .join(" ")
      .toLowerCase();
    for (const w of SHAMING) expect(text).not.toContain(w);
  });

  it("says what a solved task looked like", () => {
    const r = records.find((x) => x.testId === "A4-L2-phishing")!;
    const checks = explainTask({ ...r, details: { type: "phishing", action: "report" }, variant: 0 });
    expect(checks[0].mark).toBe("ok");
  });

  it("returns nothing for unknown tests or broken reports instead of throwing", () => {
    const r = records[0];
    expect(explainTask({ ...r, testId: "X" })).toEqual([]);
    expect(() => explainTask({ ...r, variant: 99 })).not.toThrow();
  });
});

describe("measureTask", () => {
  const base: DetailRecord = {
    testId: "A4-L1-lock-screen",
    variant: 0,
    role: "nonmedical",
    rawScore: 1,
    score: 1,
    criticalError: false,
    outcome: "ok",
    durationMs: 18_000,
    timedOut: false,
    helpUsed: false,
    passTimeMs: 15_000,
    timeLimitMs: 30_000,
    details: { action: "lock" },
  };
  it("explains a slow but correct task as the reason for Zčásti", () => {
    expect(measureTask(base).map((c) => c.textCs).join(" ")).toContain("proto „Zčásti“");
  });
  it("explains the help factor", () => {
    expect(measureTask({ ...base, helpUsed: true, score: 0.6 }).map((c) => c.textCs).join(" ")).toContain("60 %");
  });
});

describe("area reasoning", () => {
  const a = (seq: number, level: string, outcome: string) => ({ seq, taskId: "A4-L1-lock-screen", area: 4, level, outcome });

  it("names the hardest solved level and the one above that did not work", () => {
    const answers = [a(0, "intermediate", "pass"), a(1, "advanced", "fail")];
    const fb = buildResultFeedback(answers, scoreAreasDetailed(answers), "medical");
    const area = fb.areas[0];
    expect(area.level).toBe("intermediate");
    const reason = areaReasonCs(area.tasks, area.level, "normal");
    expect(reason).toContain("středně těžký úkol");
    expect(reason).toContain("Pokročilý úkol zatím nevyšel");
    expect(stepNoteCs(area.tasks, 0)).toContain("těžší");
    expect(stepNoteCs(area.tasks, 1)).toContain("skončilo");
  });

  it("agrees with the scoring engine on contradictory runs", () => {
    const answers = [a(0, "intermediate", "fail"), a(1, "basic", "fail"), a(2, "advanced", "pass")];
    const details = scoreAreasDetailed(answers);
    const fb = buildResultFeedback(answers, details, "medical");
    expect(fb.areas[0].level).toBe("below_basic");
    const reason = areaReasonCs(fb.areas[0].tasks, fb.areas[0].level, details[4]?.confidence);
    expect(reason).toContain("Začínáte");
    expect(reason).toContain("opatrně");
  });
});
