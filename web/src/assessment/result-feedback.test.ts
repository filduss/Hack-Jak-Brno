import { describe, expect, it } from "vitest";
import { AREA_INFO, buildResultFeedback, LEVEL_MEANING_CS, TASK_INFO, TASK_STATUS_CS, toneOf } from "./result-feedback";
import { scoreAreasDetailed } from "./scoring";
import { CATALOGUE } from "./tests/catalogue";

const a = (seq: number, taskId: string, area: number, level: string, outcome: string) => ({
  seq,
  taskId,
  area,
  level,
  outcome,
});

describe("result feedback content", () => {
  it("has a situation and a tip for every test in the catalogue", () => {
    for (const t of CATALOGUE) {
      expect(TASK_INFO[t.id], t.id).toBeDefined();
      expect(TASK_INFO[t.id].situationCs("medical").length).toBeGreaterThan(0);
      expect(TASK_INFO[t.id].tipCs("administrative").length).toBeGreaterThan(0);
    }
  });

  it("never uses shaming words", () => {
    const texts = [
      ...Object.values(LEVEL_MEANING_CS),
      ...Object.values(TASK_STATUS_CS),
      ...Object.values(AREA_INFO).flatMap((i) => [i.aboutCs, ...Object.values(i.nextCs)]),
      ...Object.values(TASK_INFO).flatMap((i) =>
        (["medical", "administrative"] as const).flatMap((r) => [i.situationCs(r), i.tipCs(r)]),
      ),
    ]
      .join(" ")
      .toLowerCase();
    for (const word of ["špatně", "chyba", "chybn", "neúspěch", "selhal", "nezvládl"])
      expect(texts).not.toContain(word);
  });
});

describe("buildResultFeedback", () => {
  const answers = [
    a(0, "A4-L2-phishing", 4, "intermediate", "pass"),
    a(1, "A4-L3-review-mail", 4, "advanced", "fail"),
    a(2, "A1-L2-search-guideline", 1, "intermediate", "ok"),
    a(3, "A3-L2-insert-from-mail", 3, "intermediate", "fail"),
    a(4, "A3-L1-bold-allergy", 3, "basic", "pass"),
  ];
  const fb = buildResultFeedback(answers, scoreAreasDetailed(answers), "administrative");

  it("groups tasks under their measured areas, in the order shown", () => {
    expect(fb.areas.map((x) => x.area)).toEqual([1, 3, 4]);
    expect(fb.areas[2].tasks.map((t) => t.status)).toEqual(["solved", "not_yet"]);
  });

  it("gives a tip only where the task was not fully solved", () => {
    const security = fb.areas[2].tasks;
    expect(security[0].tipCs).toBeUndefined();
    expect(security[1].tipCs).toContain("adresáta");
    expect(fb.areas[0].tasks[0].tipCs).toBeDefined(); // partly
  });

  it("words the copy-from-mail task the same for every position group", () => {
    expect(fb.areas[1].tasks[0].situationCs).toBe("Zkopírovat údaje z e-mailu do dokumentu");
    const clinical = buildResultFeedback(answers, scoreAreasDetailed(answers), "nonmedical");
    expect(clinical.areas[1].tasks[0].situationCs).toBe("Zkopírovat údaje z e-mailu do dokumentu");
  });

  it("lists strengths hardest first and counts partly solved tasks as progress", () => {
    expect(fb.strengths.map((t) => t.taskId)).toEqual(["A4-L2-phishing", "A3-L1-bold-allergy"]);
    expect(fb.solvedCount).toBe(3);
    expect(fb.taskCount).toBe(5);
  });

  it("names the DigComp competence of each task", () => {
    expect(fb.areas[2].tasks[0].competenceCs).toBe("Ochrana osobních údajů");
  });
});

describe("toneOf", () => {
  it("follows the questionnaire bands", () => {
    expect(
      toneOf({
        1: { level: "basic", confidence: "normal" },
        2: { level: "below_basic", confidence: "low" },
      }),
    ).toBe("first_steps");
    expect(
      toneOf({
        1: { level: "advanced", confidence: "normal" },
        2: { level: "advanced", confidence: "normal" },
      }),
    ).toBe("strong");
    expect(toneOf({})).toBe("good_base");
  });
});
