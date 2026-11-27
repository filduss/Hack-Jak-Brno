import { describe, expect, it } from "vitest";
import { addDays, formatPeriod, isDay, lastDay, roundStatus, today } from "./rounds";

const round = { startDate: "2026-12-01", endDate: "2026-12-14", endedAt: null };

describe("roundStatus", () => {
  it("is planned before the first day, running through the last day, ended after", () => {
    expect(roundStatus(round, "2026-11-30")).toBe("planned");
    expect(roundStatus(round, "2026-12-01")).toBe("running");
    expect(roundStatus(round, "2026-12-14")).toBe("running");
    expect(roundStatus(round, "2026-12-15")).toBe("ended");
  });
  it("is ended as soon as the admin ends it, whatever the dates", () => {
    expect(roundStatus({ ...round, endedAt: new Date("2026-12-03T10:00:00Z") }, "2026-12-03")).toBe("ended");
  });
});

describe("today", () => {
  it("uses Prague time, not UTC", () => {
    // 23:30 UTC on 30 Nov is already 1 Dec in Prague (UTC+1 in winter).
    expect(today(new Date("2026-11-30T23:30:00Z"))).toBe("2026-12-01");
  });
});

describe("dates", () => {
  it("accepts only real days", () => {
    expect(isDay("2026-12-01")).toBe(true);
    expect(isDay("2026-02-30")).toBe(false);
    expect(isDay("1. 12. 2026")).toBe(false);
  });
  it("adds days across months", () => {
    expect(addDays("2026-11-28", 14)).toBe("2026-12-12");
  });
  it("formats a period in Czech", () => {
    expect(formatPeriod("2026-12-01", "2026-12-14")).toBe("1. 12. – 14. 12. 2026");
    expect(formatPeriod("2026-12-28", "2027-01-10")).toBe("28. 12. 2026 – 10. 1. 2027");
  });
  it("last day is the early-end day when the admin ended it", () => {
    expect(lastDay(round)).toBe("2026-12-14");
    expect(lastDay({ ...round, endedAt: new Date("2026-12-05T09:00:00Z") })).toBe("2026-12-05");
  });
});
