import { describe, expect, it } from "vitest";
import { buildFocus } from "@/lib/focus";
import { STAGES } from "@/lib/emram/stages";
import {
  buildActiveRoundPayload,
  buildEndedRoundPayload,
  compileRoundPdf,
  roundPdfFilenames,
  type EndedRoundPdfInput,
  type RoundWithStatus,
} from "./round-pdf";

function assertValidPdf(buf: Buffer) {
  expect(buf.byteLength).toBeGreaterThan(5_000);
  expect(buf.subarray(0, 5).toString("ascii")).toBe("%PDF-");
}

describe("roundPdfFilenames", () => {
  it("normalises Czech diacritics for the ASCII fallback and preserves UTF-8 display name", () => {
    const names = roundPdfFilenames("Podzim 2026 — Lůžkové oddělení");
    expect(names.ascii).toBe("myska-podzim-2026-luzkove-oddeleni.pdf");
    expect(names.utf8).toBe("Myška – Podzim 2026 — Lůžkové oddělení.pdf");
  });

  it("appends device slug when device is provided", () => {
    const desktop = roundPdfFilenames("Podzim 2026", "desktop");
    expect(desktop.ascii).toBe("myska-podzim-2026-pocitac.pdf");
    expect(desktop.utf8).toBe("Myška – Podzim 2026-počítač.pdf");

    const mobile = roundPdfFilenames("Podzim 2026", "mobile");
    expect(mobile.ascii).toBe("myska-podzim-2026-telefon.pdf");
    expect(mobile.utf8).toBe("Myška – Podzim 2026-telefon.pdf");
  });

  it("falls back cleanly when name has no ASCII alphanumerics", () => {
    expect(roundPdfFilenames("///").ascii).toBe("myska-pruzkum.pdf");
  });
});

describe("Typst round PDF compilation", () => {
  it("compiles a running round handout with code and completed count only", () => {
    const round: RoundWithStatus = {
      id: "r-run",
      name: "Zima 2026",
      code: "DEMO",
      startDate: "2026-11-26",
      endDate: "2026-12-09",
      endedAt: null,
      status: "running",
    };
    const payload = buildActiveRoundPayload({
      round,
      completedCount: 7,
      generatedAt: "28. 11. 2026 15:00",
    });
    expect(payload.mode).toBe("active");
    expect(payload.completedCount).toBe(7);
    const pdf = compileRoundPdf(payload);
    assertValidPdf(pdf);
  });

  it("compiles a suppressed ended round without leaking small-group numbers", () => {
    const round: RoundWithStatus = {
      id: "r-small",
      name: "Malý průzkum",
      code: "MALY26",
      startDate: "2026-09-01",
      endDate: "2026-09-14",
      endedAt: null,
      status: "ended",
    };
    const payload = buildEndedRoundPayload({
      round,
      device: "mobile",
      summary: { respondents: 3, suppressed: true, needSupportPct: {} },
      level0NotPassed: 0,
      workplaces: [],
      focus: { points: [], strengths: [], prerequisites: 0 },
      readiness: {
        workplaces: [],
        hospital: { evaluation: null, distribution: STAGES.map(() => 0), hiddenWorkplaces: 1 },
      },
      feedback: { suppressed: true },
      mentors: [],
      generatedAt: "28. 11. 2026 15:00",
    });
    expect(payload.suppressed).toBe(true);
    expect(payload.device).toBe("mobile");
    expect(payload.deviceLabel).toBe("Telefon");
    expect("kpis" in payload).toBe(false);
    const pdf = compileRoundPdf(payload);
    assertValidPdf(pdf);
  });

  it("compiles a full ended round report and safely handles Typst-special characters in user strings", () => {
    const round: RoundWithStatus = {
      id: "r-end",
      name: "Podzim 2026 #1 $test [FN]",
      code: "PODZIM26",
      startDate: "2026-10-05",
      endDate: "2026-10-18",
      endedAt: new Date("2026-10-16T14:00:00Z"),
      status: "ended",
    };
    const needSupportPct = { 1: 42, 2: 15, 3: 33, 4: 64, 5: 50 };
    const beforePct = { 1: 60, 2: 28, 3: 45, 4: 80, 5: 62 };
    const workplaces: EndedRoundPdfInput["workplaces"] = [
      {
        id: "w1",
        name: "Urgentní / centrální příjem",
        respondents: 8,
        suppressed: false,
        needSupportPct: { 1: 63, 2: 25, 3: 50, 4: 88, 5: 75 },
      },
      {
        id: "w2",
        name: "Radiologie / zobrazovací metody",
        respondents: null,
        suppressed: true,
        needSupportPct: {},
      },
      {
        id: "w3",
        name: "Transfuzní oddělení",
        respondents: 0,
        suppressed: false,
        needSupportPct: {},
      },
    ];
    const focus = buildFocus({
      needSupportPct,
      before: { name: "Léto 2026", needSupportPct: beforePct },
      workplaces,
      tasks: [{ taskId: "A4-L2-phishing", area: 4, level: "intermediate", met: 12, notYet: 7 }],
      level0NotPassed: 2,
    });
    const payload = buildEndedRoundPayload({
      round,
      device: "desktop",
      summary: { respondents: 25, suppressed: false, needSupportPct },
      level0NotPassed: 2,
      workplaces,
      focus,
      before: { name: "Léto 2026", needSupportPct: beforePct },
      readiness: {
        workplaces: [
          {
            id: "w1",
            name: "Urgentní / centrální příjem",
            status: "ok",
            stage: 2,
            nextStage: 3,
            gaps: [],
            weakest: { basic: 75, intermediate: 38 },
          },
          { id: "w2", name: "Radiologie / zobrazovací metody", status: "suppressed" },
          { id: "w3", name: "Transfuzní oddělení", status: "no_data" },
        ],
        hospital: {
          evaluation: { stage: 2, nextStage: 3, gaps: [], weakest: { basic: 75, intermediate: 38 } },
          distribution: [0, 0, 1, 0, 0, 0, 0, 0],
          hiddenWorkplaces: 1,
        },
      },
      feedback: {
        suppressed: false,
        responses: 12,
        bands: { support: 6, middle: 4, share: 2 },
        ratings: { count: 10, average: 4.3, perStar: { 5: 5, 4: 3, 3: 2, 2: 0, 1: 0 } },
        feelings: {
          count: 6,
          per: { looking_forward: 1, calm: 2, some_worries: 2, big_worries: 0, unsure: 1 },
        },
        comments: [
          "Rychlé a srozumitelné! #super $100 [test] *hvězdička* _podtržítko_ \\lomítko",
          "Uvítala bych krátký nácvik přímo na oddělení.",
        ],
      },
      mentors: [
        { id: "m1", name: "Alena Vymyšlená", workplace: "Urgentní / centrální příjem", contact: "alena@fnbrno.test" },
        {
          id: "m2",
          name: "Petr Smyšlený",
          workplace: "Interní klinika",
          contact: "petr.smysleny@fnbrno.test",
          viaMicrosoft: true,
        },
      ],
      generatedAt: "28. 11. 2026 15:00",
    });

    expect(payload.device).toBe("desktop");
    expect(payload.deviceLabel).toBe("Počítač");
    const pdf = compileRoundPdf(payload);
    assertValidPdf(pdf);
  });
});
