import { describe, expect, it } from "vitest";
import { CATALOGUE } from "@/assessment/tests/catalogue";
import type { WorkplaceSummary } from "./aggregate";
import { AREA_GUIDE, buildFocus, summarizeTasks } from "./focus";

const wp = (name: string, pct: Partial<Record<1 | 2 | 3 | 4 | 5, number>>, suppressed = false): WorkplaceSummary => ({
  id: name,
  name,
  respondents: suppressed ? null : 10,
  suppressed,
  needSupportPct: suppressed ? {} : pct,
});

describe("buildFocus", () => {
  const focus = buildFocus({
    needSupportPct: { 1: 25, 2: 10, 3: 45, 4: 45, 5: 5 },
    before: { name: "Jaro", needSupportPct: { 4: 30, 3: 44 } },
    workplaces: [
      wp("Interna", { 4: 70 }),
      wp("Chirurgie", { 4: 50 }),
      wp("JIP", { 4: 90 }, true),
      wp("ORL", { 4: 46 }),
    ],
    tasks: [
      { taskId: "A4-L2-phishing", area: 4, level: "intermediate", met: 20, notYet: 12 },
      { taskId: "A4-L1-lock-screen", area: 4, level: "basic", met: 8, notYet: 2 },
      { taskId: "A4-L4-mfa-vishing", area: 4, level: "highly_advanced", met: 6, notYet: 6 },
    ],
    level0NotPassed: 2,
  });

  it("orders main priorities first, then by share, ties by NIS relevance (safety first)", () => {
    expect(focus.points.map((p) => [p.area, p.priority])).toEqual([
      [4, "high"],
      [3, "high"],
      [1, "medium"],
    ]);
  });

  it("lists areas below the medium threshold as strengths, lowest need first", () => {
    expect(focus.strengths.map((s) => s.area)).toEqual([5, 2]);
  });

  it("calls out only notable changes against the previous round", () => {
    expect(focus.points[0].trend).toEqual({ delta: 15, beforeName: "Jaro" });
    expect(focus.points[1].trend).toBeUndefined(); // 45 vs 44
  });

  it("names workplaces well above the hospital, never suppressed ones", () => {
    // hospital 45 % -> named from 55 % (45 + gap 10); Chirurgie 50 % and ORL 46 % are not
    expect(focus.points[0].workplaces).toEqual([{ name: "Interna", pct: 70 }]);
  });

  it("picks the foundation-level task most often not yet solved", () => {
    expect(focus.points[0].hardestTask).toEqual({
      taskId: "A4-L2-phishing",
      level: "intermediate",
      met: 20,
      notYetPct: 60,
    });
  });

  it("passes the Level 0 count through", () => {
    expect(focus.prerequisites).toBe(2);
  });
});

describe("summarizeTasks", () => {
  it("counts each person once and drops small groups", () => {
    const person = (outcome: string) => [{ taskId: "T", area: 1, level: "basic", outcome }];
    const rows = [person("pass"), person("fail"), person("ok"), person("fail"), person("pass")];
    expect(summarizeTasks(rows)).toEqual([{ taskId: "T", area: 1, level: "basic", met: 5, notYet: 2 }]);
    expect(summarizeTasks(rows.slice(0, 4))).toEqual([]);
  });
});

describe("AREA_GUIDE", () => {
  it("cites real DigComp statement ids of its own area", () => {
    for (const [area, guide] of Object.entries(AREA_GUIDE)) {
      expect(guide.targets.length).toBeGreaterThan(0);
      for (const t of guide.targets) expect(t.ref).toMatch(new RegExp(`^CS${area}\\.\\d\\.\\d{2}$`));
      expect(guide.actionsCs.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("every test area has a guide", () => {
    for (const t of CATALOGUE) expect(AREA_GUIDE[t.area]).toBeDefined();
  });
});
