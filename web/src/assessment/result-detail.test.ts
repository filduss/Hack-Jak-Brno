import { describe, expect, it } from "vitest";
import { outcomeOf, type EndReason } from "./engine/outcome";
import { areaReasonCs, explainTask, measureTask, RULES_CS, stepNoteCs, type DetailRecord } from "./result-detail";
import { WRONG_ACTIONS_BY_TEST } from "./tests/wrong-actions";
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
          criticalError: !!rep.criticalError,
          outcome: "fail",
          durationMs: 30_000,
          skipped: true,
          endReason: "skipped",
          layout: "desktop",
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
    const checks = explainTask({ ...r, details: { picked: "sender" }, variant: 0 });
    expect(checks[0].mark).toBe("ok");
  });

  it("returns nothing for unknown tests or broken reports instead of throwing", () => {
    const r = records[0];
    expect(explainTask({ ...r, testId: "X" })).toEqual([]);
    expect(() => explainTask({ ...r, variant: 99 })).not.toThrow();
  });
});

function recordFor(endReason: EndReason, wrongAction: string | null = null): DetailRecord {
  return {
    testId: "A1-L1-move-file",
    variant: 0,
    role: "nonmedical",
    rawScore: endReason === "solved" ? 1 : 0,
    criticalError: endReason === "critical",
    outcome: outcomeOf(endReason),
    durationMs: 120_000,
    skipped: endReason === "skipped",
    endReason,
    wrongAction,
    layout: "desktop",
    details: { movedTo: endReason === "solved" ? "a" : null },
  };
}

const text = (r: DetailRecord) => measureTask(r).map((c) => c.textCs).join(" ");

describe("measureTask", () => {
  it("passes a solved task whatever the time, and never talks about seconds", () => {
    const r = recordFor("solved");
    expect(r.outcome).toBe("pass");
    expect(text(r)).toContain("dokončili");
    expect(text(r)).not.toMatch(/\d+ s\b/);
  });

  it("names the marked wrong button that ended the task", () => {
    expect(text(recordFor("wrong", "delete"))).toContain(WRONG_ACTIONS_BY_TEST["A1-L1-move-file"].delete);
    expect(text(recordFor("wrong"))).toContain("jeden pokus");
  });

  it("explains skipped and critical", () => {
    expect(text(recordFor("skipped"))).toContain("Přeskočit úkol");
    expect(text(recordFor("critical"))).toContain("rizikový");
  });

  it("states the one-try rule with no time limit and no points", () => {
    const rules = RULES_CS.join(" ");
    expect(rules).toContain("jeden pokus");
    expect(rules).toContain("Na čase nezáleží");
    expect(rules.toLowerCase()).not.toContain("bod");
    expect(rules).not.toMatch(/\d+ s\b/);
  });

  it("every marked wrong button has a calm sentence", () => {
    for (const [id, map] of Object.entries(WRONG_ACTIONS_BY_TEST))
      for (const [key, sentence] of Object.entries(map)) {
        expect(sentence.trim().length, `${id} ${key}`).toBeGreaterThan(0);
        for (const w of SHAMING) expect(sentence.toLowerCase(), `${id} ${key}`).not.toContain(w);
      }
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
