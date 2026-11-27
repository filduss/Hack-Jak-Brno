// Survey rounds (průzkumy): status and dates. Pure, so it runs anywhere and is unit-tested.
//
// Dates are calendar days ("YYYY-MM-DD") in the hospital's time zone, compared as strings.
// A round runs from the start of its first day to the end of its last day, unless the admin ends it early.
import { TIME_ZONE } from "./config";

export type RoundStatus = "planned" | "running" | "ended";

export type RoundDates = { startDate: string; endDate: string; endedAt: Date | null };

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Today's date in the hospital's time zone, e.g. "2026-11-28". */
export function today(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);
}

export function roundStatus(r: RoundDates, day = today()): RoundStatus {
  if (r.endedAt || day > r.endDate) return "ended";
  if (day < r.startDate) return "planned";
  return "running";
}

/** A real calendar day in YYYY-MM-DD form (rejects "2026-02-30"). */
export function isDay(s: string): boolean {
  if (!DAY.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** "2026-12-01" -> "1. 12. 2026" */
export function formatDay(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return `${d}. ${m}. ${y}`;
}

/** "1. 12. – 14. 12. 2026", or with both years when they differ. */
export function formatPeriod(start: string, end: string): string {
  const [ys, ms, ds] = start.split("-").map(Number);
  return ys === Number(end.slice(0, 4)) ? `${ds}. ${ms}. – ${formatDay(end)}` : `${formatDay(start)} – ${formatDay(end)}`;
}

/** The day the round actually stopped: the early-end day if the admin ended it, else its last day. */
export function lastDay(r: RoundDates): string {
  if (!r.endedAt) return r.endDate;
  const ended = today(r.endedAt);
  return ended < r.endDate ? ended : r.endDate;
}

export const STATUS_LABEL_CS: Record<RoundStatus, string> = {
  planned: "Připravený",
  running: "Probíhá",
  ended: "Ukončený",
};
