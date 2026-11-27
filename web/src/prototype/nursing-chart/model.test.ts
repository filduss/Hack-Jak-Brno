import { describe, expect, it } from "vitest";
import { NOW, assess, balanceOfDay, initialState, news2, newsNeedsDoctor, parseNum, slotState } from "./model";
import { TASKS } from "./tasks";

describe("news2", () => {
  it("scores a stable patient low", () => {
    const n = news2({ sys: 135, dia: 85, pulse: 72, rr: 16, spo2: 97, temp: 36.8, avpu: "A" });
    expect(n?.total).toBe(0);
    expect(n?.level).toBe("low");
    expect(newsNeedsDoctor(n)).toBe(false);
  });

  it("scores the deterioration task high (RCP NEWS2 table)", () => {
    // rr 24 → 2, SpO₂ 92 → 2, sys 95 → 2, pulse 118 → 2, temp 38,4 → 1
    const n = news2({ sys: 95, dia: 60, pulse: 118, rr: 24, spo2: 92, temp: 38.4, avpu: "A" });
    expect(n?.total).toBe(9);
    expect(n?.level).toBe("high");
    expect(newsNeedsDoctor(n)).toBe(true);
  });

  it("flags a single 3-point parameter even with a low total", () => {
    const n = news2({ sys: 130, pulse: 80, rr: 16, spo2: 97, temp: 36.8, avpu: "V" });
    expect(n?.total).toBe(3);
    expect(n?.level).toBe("lowMedium");
  });

  it("needs all parameters", () => {
    expect(news2({ sys: 130, pulse: 80 })).toBeNull();
  });
});

describe("values", () => {
  it("accepts the Czech decimal comma", () => {
    expect(parseNum("36,8")).toBe(36.8);
    expect(parseNum(" ")).toBeUndefined();
    expect(parseNum("abc")).toBeNaN();
  });

  it("separates abnormal from implausible (the 850 kg typo)", () => {
    expect(assess("weight", 850)).toBe("implausible");
    expect(assess("weight", 85)).toBe("ok");
    expect(assess("temp", 38.9)).toBe("high");
    expect(assess("spo2", 92)).toBe("low");
  });
});

describe("initial chart", () => {
  const s = initialState();

  it("has the 10:00 measurement missing and 14:00 due", () => {
    expect(slotState(s, 8 * 60).state).toBe("missing");
    expect(slotState(s, 12 * 60).state).toBe("due");
    expect(slotState(s, 16 * 60).state).toBe("planned");
    expect(NOW).toBe(14 * 60 + 10);
  });

  it("counts the given infusion into today's intake", () => {
    const b = balanceOfDay(s, 0);
    expect(b.intake).toBe(1200); // 200 ml per os + 1000 ml Plasma-Lyte
    expect(b.output).toBe(350);
  });

  it("starts with no practice task solved", () => {
    expect(TASKS.filter((t) => t.check(s))).toEqual([]);
  });
});

describe("latestEntry", () => {
  it("prefers the later-written of two measurements at the same minute", async () => {
    const { latestEntry } = await import("./model");
    const s = initialState();
    const base = { by: "x", source: "ručně" as const, enteredAt: NOW, history: [] };
    s.entries.push({ ...base, id: "a", t: NOW, v: { pulse: 70 } }, { ...base, id: "b", t: NOW, v: { pulse: 118 } });
    expect(latestEntry(s)?.id).toBe("b");
  });
});
