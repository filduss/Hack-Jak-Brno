// Nursing chart ("teplotka") prototype: data model, rules and synthetic data.
// Requirement numbers (P.xxx) and scenarios refer to the FN Brno NIS tender, Annex 1 of the
// work contract (Technická specifikace) and Annex 14 (Scénáře pro prezentaci).
// Invented patient and staff only (see src/assessment/mock-data/people.ts).

/** Time = minutes from today's midnight (yesterday 10:00 = -1440 + 600). The prototype clock is frozen. */
export const NOW = 14 * 60 + 10;
export const DAY = 1440;
/** Patient admitted the day before yesterday at 09:30. */
export const ADMITTED = -2 * DAY + 9 * 60 + 30;

export const ME = "Bc. Jana Svobodová";
export const DOCTOR = "MUDr. Petr Malý";
const NIGHT = "Lucie Marková";
const DAYNURSE = "Marie Dvořáková";

export const PATIENT = {
  surname: "HORÁK",
  name: "Jan",
  age: 78,
  sex: "muž",
  born: "1948",
  id: "P-48213",
  room: "pokoj 3, lůžko 2",
  ward: "Odd. 7 – Cévní chirurgie",
  diagnosis: "I74.3 Embolie a trombóza tepen dolních končetin",
  allergy: "Penicilin",
  cave: "Antikoagulace (heparin)",
  fallRisk: "vysoké",
  bloodGroup: "A Rh+",
};

// ---------- time helpers ----------

export const dayOf = (t: number) => Math.floor(t / DAY);
export const minuteOfDay = (t: number) => ((t % DAY) + DAY) % DAY;
const pad = (n: number) => String(n).padStart(2, "0");
export const fmtTime = (t: number) => `${pad(Math.floor(minuteOfDay(t) / 60))}:${pad(minuteOfDay(t) % 60)}`;
/** Today is Friday 27. 11. 2026 (the hackathon). */
export const fmtDate = (day: number) => `${27 + day}. 11.`;
const WEEKDAYS = ["Ne", "Po", "Út", "St", "Čt", "Pá", "So"];
export const weekday = (day: number) => WEEKDAYS[(5 + day + 70) % 7];
export const dayName = (day: number) => (day === 0 ? "Dnes" : day === -1 ? "Včera" : weekday(day));
export const fmtDateTime = (t: number) => `${fmtDate(dayOf(t))} ${fmtTime(t)}`;

/** Measurements are ordered every 4 hours (02, 06, 10, 14, 18, 22). One chart column = 4 hours. */
export const SLOT = 240;
export const slotStart = (t: number) => Math.floor(t / SLOT) * SLOT;
export function slotsForDays(days: number): number[] {
  const first = -(days - 1) * DAY;
  return Array.from({ length: days * 6 }, (_, i) => first + i * SLOT);
}
/** Parse "14:05" into minutes of the day. */
export function parseClock(s: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

// ---------- values ----------

export type Avpu = "A" | "C" | "V" | "P" | "U";
export const AVPU: { v: Avpu; label: string }[] = [
  { v: "A", label: "A – bdělý, orientovaný" },
  { v: "C", label: "C – nově zmatený" },
  { v: "V", label: "V – reaguje na oslovení" },
  { v: "P", label: "P – reaguje na bolest" },
  { v: "U", label: "U – nereaguje" },
];

export interface Vitals {
  sys?: number;
  dia?: number;
  pulse?: number;
  rr?: number;
  spo2?: number;
  /** Supplemental oxygen (NEWS2 adds 2 points). */
  o2?: boolean;
  temp?: number;
  avpu?: Avpu;
  pain?: number;
}

export type NumKey = "sys" | "dia" | "pulse" | "rr" | "spo2" | "temp" | "pain" | "weight" | "height";

export interface FieldMeta {
  label: string;
  unit: string;
  /** Outside min..max the value is implausible: the system asks to fix or confirm it (scenario 6.50). */
  min: number;
  max: number;
  /** Outside low..high the value is shown as abnormal (scenario 9.6). */
  low?: number;
  high?: number;
  decimals?: number;
}

export const FIELDS: Record<NumKey, FieldMeta> = {
  sys: { label: "Krevní tlak – systolický", unit: "mmHg", min: 40, max: 300, low: 100, high: 140 },
  dia: { label: "Krevní tlak – diastolický", unit: "mmHg", min: 20, max: 200, low: 60, high: 90 },
  pulse: { label: "Puls", unit: "/min", min: 20, max: 250, low: 60, high: 100 },
  rr: { label: "Dechová frekvence", unit: "/min", min: 4, max: 60, low: 12, high: 20 },
  spo2: { label: "Saturace kyslíkem (SpO₂)", unit: "%", min: 50, max: 100, low: 94 },
  temp: { label: "Tělesná teplota", unit: "°C", min: 30, max: 43, low: 36, high: 37.5, decimals: 1 },
  pain: { label: "Bolest (škála 0–10)", unit: "", min: 0, max: 10, high: 3 },
  weight: { label: "Hmotnost", unit: "kg", min: 2, max: 300, decimals: 1 },
  height: { label: "Výška", unit: "cm", min: 40, max: 250 },
};

export type Check = "ok" | "low" | "high" | "implausible";

export function assess(key: NumKey, value: number | undefined): Check {
  if (value === undefined) return "ok";
  const f = FIELDS[key];
  if (!Number.isFinite(value) || value < f.min || value > f.max) return "implausible";
  if (f.low !== undefined && value < f.low) return "low";
  if (f.high !== undefined && value > f.high) return "high";
  return "ok";
}

/** Czech decimal comma accepted. Empty → undefined, garbage → NaN. */
export function parseNum(s: string): number | undefined {
  const t = s.trim().replace(",", ".");
  if (t === "") return undefined;
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

export const fmtNum = (n: number, decimals = 0) => n.toFixed(decimals).replace(".", ",");

// ---------- NEWS2 (Royal College of Physicians 2017, SpO₂ scale 1) — P.173–P.177, scenario 15.3 ----------

export type NewsLevel = "low" | "lowMedium" | "medium" | "high";
export const NEWS_LABEL: Record<NewsLevel, string> = {
  low: "nízké riziko",
  lowMedium: "nízké–střední riziko",
  medium: "střední riziko",
  high: "vysoké riziko",
};

export interface News {
  total: number;
  level: NewsLevel;
  parts: { rr: number; spo2: number; o2: number; sys: number; pulse: number; avpu: number; temp: number };
}

const band = (v: number, rules: [number, number][]) => {
  for (const [upTo, pts] of rules) if (v <= upTo) return pts;
  return 0;
};

/** Needs all six measured parameters; returns null when any is missing. */
export function news2(v: Vitals): News | null {
  if (v.rr === undefined || v.spo2 === undefined || v.sys === undefined || v.pulse === undefined || v.temp === undefined || !v.avpu)
    return null;
  const parts = {
    rr: band(v.rr, [[8, 3], [11, 1], [20, 0], [24, 2], [Infinity, 3]]),
    spo2: band(v.spo2, [[91, 3], [93, 2], [95, 1], [Infinity, 0]]),
    o2: v.o2 ? 2 : 0,
    sys: band(v.sys, [[90, 3], [100, 2], [110, 1], [219, 0], [Infinity, 3]]),
    pulse: band(v.pulse, [[40, 3], [50, 1], [90, 0], [110, 1], [130, 2], [Infinity, 3]]),
    avpu: v.avpu === "A" ? 0 : 3,
    temp: band(v.temp, [[35, 3], [36, 1], [38, 0], [39, 1], [Infinity, 2]]),
  };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  const anyThree = Object.values(parts).some((p) => p === 3);
  const level: NewsLevel = total >= 7 ? "high" : total >= 5 ? "medium" : anyThree ? "lowMedium" : "low";
  return { total, level, parts };
}

/** The system asks the nurse to inform a doctor from NEWS2 5, or when one parameter scores 3. */
export const newsNeedsDoctor = (n: News | null) => !!n && n.level !== "low";

// ---------- records ----------

export interface Revision {
  at: number;
  by: string;
  field: NumKey | "avpu";
  from: string;
  to: string;
  reason: string;
}

export interface Entry {
  id: string;
  t: number;
  v: Vitals;
  by: string;
  source: "ručně" | "z monitoru";
  enteredAt: number;
  history: Revision[];
  /** The nurse saved a value the system flagged as implausible. */
  confirmedOdd?: string[];
  invalid?: { by: string; at: number; reason: string };
}

export interface FluidEntry {
  id: string;
  t: number;
  dir: "in" | "out";
  kind: string;
  ml: number;
  by: string;
  /** Counted automatically from a given infusion (P.511). */
  auto?: boolean;
}

export const FLUID_KINDS = {
  in: ["Per os (pití)", "Sonda", "Jiný příjem"],
  out: ["Moč", "Zvracení", "Stolice", "Drén", "Jiný výdej"],
} as const;

export interface Drug {
  id: string;
  name: string;
  detail: string;
  /** Infusion volume counted into the fluid balance when given. */
  volume?: number;
}

export const DRUGS: Drug[] = [
  { id: "para", name: "Paracetamol 500 mg", detail: "1 tbl. p.o. (ústy)" },
  { id: "plasma", name: "Plasma-Lyte 1000 ml", detail: "i.v. infuze, 8 hodin", volume: 1000 },
];

export type DoseStatus = "planned" | "given" | "notGiven";
export const NOT_GIVEN_REASONS = ["Pacient odmítl", "Pacient zvrací", "Pacient není na oddělení", "Lék není k dispozici", "Jiný důvod"];

export interface Dose {
  id: string;
  drugId: string;
  t: number;
  status: DoseStatus;
  reason?: string;
  by?: string;
  at?: number;
}

export interface ChartState {
  entries: Entry[];
  fluids: FluidEntry[];
  doses: Dose[];
  bio: { height: number; weight: number; weightAt: number; weightSource: string; weightBy: string };
  /** Daily fluid balance closed by a nurse at the end of the day (scenario 9.2). */
  closedDays: Record<number, { by: string; at: number }>;
  /** Entries for which the nurse used „Informovat lékaře“ after a NEWS2 alert. */
  doctorInformed: string[];
  seq: number;
}

// ---------- synthetic history ----------

type Row = [day: number, hour: number, sys: number, dia: number, pulse: number, rr: number, spo2: number, temp: number, pain: number, by: string];
const HISTORY: Row[] = [
  [-2, 10, 152, 88, 96, 18, 95, 36.9, 6, DAYNURSE],
  [-2, 14, 145, 85, 90, 18, 96, 37.0, 4, DAYNURSE],
  [-2, 18, 140, 82, 86, 17, 96, 37.1, 3, NIGHT],
  [-2, 22, 138, 80, 84, 16, 97, 36.8, 2, NIGHT],
  [-1, 2, 132, 78, 78, 16, 97, 36.6, 2, NIGHT],
  [-1, 6, 135, 80, 80, 16, 96, 36.7, 3, NIGHT],
  [-1, 10, 140, 84, 82, 17, 96, 37.0, 3, DAYNURSE],
  [-1, 14, 138, 82, 80, 16, 97, 37.2, 2, DAYNURSE],
  [-1, 18, 136, 80, 78, 16, 97, 37.0, 2, NIGHT],
  [-1, 22, 130, 78, 76, 15, 97, 36.8, 1, NIGHT],
  [0, 2, 128, 76, 74, 15, 97, 36.6, 1, NIGHT],
  // 38,9 °C is a typing mistake by the night nurse (should be 36,9): practice task „oprava záznamu“.
  [0, 6, 134, 80, 76, 16, 97, 38.9, 2, NIGHT],
];

export function initialState(): ChartState {
  const entries: Entry[] = HISTORY.map(([day, hour, sys, dia, pulse, rr, spo2, temp, pain, by]) => {
    const t = day * DAY + hour * 60 + 5;
    return { id: `e${day}-${hour}`, t, v: { sys, dia, pulse, rr, spo2, temp, pain, avpu: "A", o2: false }, by, source: "ručně", enteredAt: t + 3, history: [] };
  });
  const dose = (drugId: string, day: number, hour: number, status: DoseStatus, by?: string): Dose => {
    const t = day * DAY + hour * 60;
    return { id: `${drugId}${day}-${hour}`, drugId, t, status, by, at: status === "given" ? t + 7 : undefined };
  };
  const doses: Dose[] = [
    dose("plasma", -2, 10, "given", DAYNURSE),
    dose("para", -2, 14, "given", DAYNURSE),
    dose("para", -2, 22, "given", NIGHT),
    dose("plasma", -1, 6, "given", NIGHT),
    dose("para", -1, 6, "given", NIGHT),
    dose("para", -1, 14, "given", DAYNURSE),
    dose("para", -1, 22, "given", NIGHT),
    dose("plasma", 0, 6, "given", NIGHT),
    dose("para", 0, 6, "given", NIGHT),
    dose("para", 0, 14, "planned"),
    dose("para", 0, 22, "planned"),
  ];
  const f = (id: string, day: number, hh: number, mm: number, dir: "in" | "out", kind: string, ml: number, by: string): FluidEntry => ({
    id,
    t: day * DAY + hh * 60 + mm,
    dir,
    kind,
    ml,
    by,
  });
  const fluids: FluidEntry[] = [
    f("f1", -2, 13, 0, "in", "Per os (pití)", 300, DAYNURSE),
    f("f2", -2, 19, 30, "in", "Per os (pití)", 500, NIGHT),
    f("f3", -2, 16, 0, "out", "Moč", 450, DAYNURSE),
    f("f4", -2, 21, 0, "out", "Moč", 500, NIGHT),
    f("f5", -1, 8, 0, "in", "Per os (pití)", 400, NIGHT),
    f("f6", -1, 13, 0, "in", "Per os (pití)", 300, DAYNURSE),
    f("f7", -1, 19, 0, "in", "Per os (pití)", 500, NIGHT),
    f("f8", -1, 7, 0, "out", "Moč", 600, NIGHT),
    f("f9", -1, 15, 0, "out", "Moč", 550, DAYNURSE),
    f("f10", -1, 22, 0, "out", "Moč", 700, NIGHT),
    f("f11", 0, 8, 0, "in", "Per os (pití)", 200, DAYNURSE),
    f("f12", 0, 7, 0, "out", "Moč", 350, NIGHT),
  ];
  return {
    entries,
    fluids,
    doses,
    bio: { height: 185, weight: 82, weightAt: -2 * DAY + 10 * 60, weightSource: "zvážen", weightBy: DAYNURSE },
    closedDays: { [-2]: { by: NIGHT, at: -1 * DAY + 5 }, [-1]: { by: NIGHT, at: 5 } },
    doctorInformed: [],
    seq: 100,
  };
}

// ---------- derived data ----------

export const drug = (id: string) => DRUGS.find((d) => d.id === id)!;
export const validEntries = (s: ChartState) => s.entries.filter((e) => !e.invalid);

/** Newest measurement; with equal times the one written last wins (stable sort keeps write order). */
export function latestEntry(s: ChartState): Entry | undefined {
  return validEntries(s)
    .filter((e) => e.t <= NOW)
    .sort((a, b) => a.t - b.t)
    .at(-1);
}

/** Infusions given count into the intake automatically (P.428, P.511). */
export function allFluids(s: ChartState): FluidEntry[] {
  const auto: FluidEntry[] = s.doses
    .filter((d) => d.status === "given" && drug(d.drugId).volume)
    .map((d) => ({ id: `auto-${d.id}`, t: d.t, dir: "in", kind: `Infuze – ${drug(d.drugId).name}`, ml: drug(d.drugId).volume!, by: d.by ?? "", auto: true }));
  return [...s.fluids, ...auto].sort((a, b) => a.t - b.t);
}

export function balanceOfDay(s: ChartState, day: number) {
  const list = allFluids(s).filter((x) => dayOf(x.t) === day);
  const intake = list.filter((x) => x.dir === "in").reduce((a, x) => a + x.ml, 0);
  const output = list.filter((x) => x.dir === "out").reduce((a, x) => a + x.ml, 0);
  return { list, intake, output, balance: intake - output };
}

export function cumulativeBalance(s: ChartState) {
  return allFluids(s).reduce((a, x) => a + (x.dir === "in" ? x.ml : -x.ml), 0);
}

export type SlotState = "before" | "done" | "missing" | "due" | "planned";

/** Status of a 4-hour column for the ordered measurement (P.579, scenario 9.34). */
export function slotState(s: ChartState, start: number): { state: SlotState; entries: Entry[] } {
  const entries = validEntries(s)
    .filter((e) => slotStart(e.t) === start)
    .sort((a, b) => a.t - b.t);
  if (entries.length) return { state: "done", entries };
  const due = start + 120; // ordered at 02, 06, 10, …
  if (due < ADMITTED) return { state: "before", entries };
  if (due > NOW) return { state: "planned", entries };
  if (slotStart(NOW) === start) return { state: "due", entries };
  return { state: "missing", entries };
}

export const bmi = (heightCm: number, kg: number) => kg / (heightCm / 100) ** 2;

export const fmtSigned = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0");
