"use client";
// Side panels and dialogs of the mock NIS. An invented product look (slate/sky), like the mock-os kit.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { NewsChip } from "./ChartGrid";
import {
  AVPU,
  DOCTOR,
  FIELDS,
  FLUID_KINDS,
  NEWS_LABEL,
  NOT_GIVEN_REASONS,
  NOW,
  PATIENT,
  DAY,
  assess,
  balanceOfDay,
  bmi,
  cumulativeBalance,
  dayName,
  dayOf,
  drug,
  fmtDate,
  fmtDateTime,
  fmtNum,
  fmtSigned,
  fmtTime,
  latestEntry,
  news2,
  parseClock,
  parseNum,
  slotState,
  slotStart,
  type Avpu,
  type ChartState,
  type Dose,
  type Entry,
  type News,
  type NumKey,
  type Vitals,
} from "./model";

export const NIS_BTN = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-3 text-base font-semibold disabled:opacity-40";
export const NIS_PRIMARY = `${NIS_BTN} bg-sky-800 text-white hover:bg-sky-900`;
export const NIS_SECONDARY = `${NIS_BTN} border border-slate-500 bg-white text-slate-900 hover:bg-slate-100`;
const INPUT = "h-11 w-full rounded-md border border-slate-500 bg-white px-2 text-base tabular-nums focus:border-sky-700 focus:ring-2 focus:ring-sky-700/30 focus:outline-none";

// ---------- shells ----------

export function SidePanel({ title, onClose, children, guide }: { title: string; onClose?(): void; children: ReactNode; guide?: string }) {
  return (
    <section aria-label={title} data-guide={guide} className="flex min-h-0 flex-col">
      <header className="flex items-center gap-2 border-b border-slate-300 bg-slate-100 px-3 py-2">
        <h2 className="text-base font-bold">{title}</h2>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Zavřít panel" className="ml-auto size-11 rounded-md text-xl hover:bg-slate-200">
            ×
          </button>
        )}
      </header>
      <div className="min-h-0 flex-1 overflow-auto p-3">{children}</div>
    </section>
  );
}

export function Modal({
  title,
  onClose,
  children,
  alert = false,
  wide = false,
}: {
  title: string;
  onClose?(): void;
  children: ReactNode;
  alert?: boolean;
  wide?: boolean;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>("input, select, button:not([data-close])")?.focus();
    return () => prev?.focus?.();
  }, []);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
      <div
        ref={box}
        role={alert ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={id}
        className={`flex max-h-full w-full flex-col overflow-hidden rounded-lg bg-white shadow-2xl ${wide ? "max-w-2xl" : "max-w-md"} ${alert ? "ring-4 ring-red-700" : ""}`}
      >
        <header className={`flex items-center gap-2 px-4 py-2 ${alert ? "bg-red-700 text-white" : "bg-slate-100"}`}>
          <h2 id={id} className="text-lg font-bold">
            {title}
          </h2>
          {onClose && (
            <button type="button" data-close onClick={onClose} aria-label="Zavřít" className="ml-auto size-11 rounded-md text-2xl hover:bg-black/10">
              ×
            </button>
          )}
        </header>
        <div className="min-h-0 overflow-auto p-4">{children}</div>
      </div>
    </div>
  );
}

function FieldError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="mt-2 rounded-md border border-amber-700 bg-amber-50 px-3 py-2 text-sm text-amber-950">
      {children}
    </p>
  );
}

function CheckText({ k, v }: { k: NumKey; v: number | undefined }) {
  const c = assess(k, v);
  if (v === undefined || c === "ok") return null;
  const text = c === "high" ? "↑ nad normou" : c === "low" ? "↓ pod normou" : "‼ neobvyklé";
  return <span className="text-sm font-semibold text-red-700">{text}</span>;
}

// ---------- measurement form (P.560, scénáře 9.6, 9.34, 6.50) ----------

type Strs = Record<"sys" | "dia" | "pulse" | "rr" | "spo2" | "temp", string>;
const EMPTY: Strs = { sys: "", dia: "", pulse: "", rr: "", spo2: "", temp: "" };
const toStrs = (v: Vitals): Strs => ({
  sys: v.sys?.toString() ?? "",
  dia: v.dia?.toString() ?? "",
  pulse: v.pulse?.toString() ?? "",
  rr: v.rr?.toString() ?? "",
  spo2: v.spo2?.toString() ?? "",
  temp: v.temp !== undefined ? fmtNum(v.temp, 1) : "",
});

/** Simulated bedside monitor reading (P.424): close to, but not the same as, the practice values. */
const MONITOR: Vitals = { sys: 136, dia: 84, pulse: 74, rr: 16, spo2: 97, temp: 36.8, avpu: "A" };

export interface NewEntry {
  t: number;
  v: Vitals;
  source: Entry["source"];
  confirmedOdd: string[];
}

export function MeasurementForm({ state, initialT, onSave, onCancel }: { state: ChartState; initialT: number; onSave(e: NewEntry): void; onCancel(): void }) {
  const [day, setDay] = useState(dayOf(initialT));
  const [clock, setClock] = useState(fmtTime(initialT));
  const [s, setS] = useState<Strs>(EMPTY);
  const [o2, setO2] = useState(false);
  const [avpu, setAvpu] = useState<Avpu | "">("");
  const [pain, setPain] = useState<number | undefined>(undefined);
  const [source, setSource] = useState<Entry["source"]>("ručně");
  const [error, setError] = useState("");
  const [odd, setOdd] = useState<{ key: NumKey; value: number }[] | null>(null);
  const first = useRef<HTMLInputElement>(null);
  useEffect(() => first.current?.focus(), []);

  const nums = Object.fromEntries((Object.keys(s) as (keyof Strs)[]).map((k) => [k, parseNum(s[k])])) as Record<keyof Strs, number | undefined>;
  const vitals: Vitals = { ...nums, o2, avpu: avpu || undefined, pain };
  const preview = news2(vitals);
  const set = (k: keyof Strs) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setS((x) => ({ ...x, [k]: e.target.value }));
    setSource("ručně");
  };

  const fill = (v: Vitals, src: Entry["source"]) => {
    setS(toStrs(v));
    setAvpu(v.avpu ?? "");
    setO2(!!v.o2);
    setPain(v.pain);
    setSource(src);
  };

  function trySave(confirmed: boolean) {
    setError("");
    const m = parseClock(clock);
    if (m === null) return setError("Napište čas ve tvaru hodiny:minuty, například 14:05.");
    const t = day * DAY + m;
    if (t > NOW) return setError(`Čas měření je v budoucnosti. Zadejte čas nejpozději ${fmtTime(NOW)}.`);
    const bad = (Object.keys(nums) as (keyof Strs)[]).find((k) => Number.isNaN(nums[k]));
    if (bad) return setError(`${FIELDS[bad].label}: napište jen číslo (desetinná čárka je v pořádku).`);
    const filled = Object.values(nums).some((x) => x !== undefined) || avpu || pain !== undefined;
    if (!filled) return setError("Vyplňte alespoň jednu hodnotu.");
    const oddList = (Object.keys(nums) as (keyof Strs)[]).filter((k) => assess(k, nums[k]) === "implausible").map((k) => ({ key: k as NumKey, value: nums[k]! }));
    if (oddList.length && !confirmed) return setOdd(oddList);
    onSave({ t, v: vitals, source, confirmedOdd: confirmed ? oddList.map((o) => o.key) : [] });
  }

  const numField = (k: keyof Strs, label: string, unit: string, ref?: React.Ref<HTMLInputElement>) => (
    <label className="block">
      <span className="flex items-baseline gap-2 text-sm font-semibold">
        {label} <span className="font-normal text-slate-600">{unit}</span>
      </span>
      <input ref={ref} className={INPUT} inputMode="decimal" autoComplete="off" value={s[k]} onChange={set(k)} />
      <span className="block min-h-5">
        <CheckText k={k} v={nums[k]} />
      </span>
    </label>
  );

  const last = latestEntry(state);

  return (
    <SidePanel title="Nové měření" onClose={onCancel}>
      <form
        className="relative space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          trySave(false);
        }}
      >
        <div className="flex gap-2">
          <label className="block flex-1">
            <span className="text-sm font-semibold">Den</span>
            <select className={INPUT} value={day} onChange={(e) => setDay(Number(e.target.value))}>
              {[0, -1, -2].map((d) => (
                <option key={d} value={d}>
                  {dayName(d)} {fmtDate(d)}
                </option>
              ))}
            </select>
          </label>
          <label className="block w-28">
            <span className="text-sm font-semibold">Čas</span>
            <input className={INPUT} value={clock} onChange={(e) => setClock(e.target.value)} inputMode="numeric" aria-describedby="clock-hint" />
          </label>
        </div>
        <p id="clock-hint" className="-mt-2 text-xs text-slate-600">
          Čas, kdy jste měřili – ne kdy zapisujete.
        </p>

        <div className="flex flex-wrap gap-2">
          <button type="button" data-guide="monitor" className={`${NIS_SECONDARY} min-h-10 flex-1 text-sm`} onClick={() => fill(MONITOR, "z monitoru")}>
            📟 Načíst z monitoru
          </button>
          <button type="button" data-guide="copy" disabled={!last} className={`${NIS_SECONDARY} min-h-10 flex-1 text-sm`} onClick={() => last && fill(last.v, "ručně")}>
            ⧉ Převzít poslední
          </button>
        </div>
        {source === "z monitoru" && <p className="text-xs text-slate-700">Hodnoty jsou z monitoru. Zkontrolujte je a případně přepište.</p>}

        <fieldset>
          <legend className="flex w-full items-baseline gap-2 text-sm font-semibold">
            Krevní tlak <span className="font-normal text-slate-600">mmHg</span>
            <span className="ml-auto">
              <CheckText k="sys" v={nums.sys} /> <CheckText k="dia" v={nums.dia} />
            </span>
          </legend>
          <div className="flex items-center gap-2">
            <input ref={first} aria-label="Systolický tlak (horní)" placeholder="horní" className={INPUT} inputMode="numeric" value={s.sys} onChange={set("sys")} />
            <span aria-hidden className="text-xl">
              /
            </span>
            <input aria-label="Diastolický tlak (dolní)" placeholder="dolní" className={INPUT} inputMode="numeric" value={s.dia} onChange={set("dia")} />
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-2">
          {numField("pulse", "Puls", "/min")}
          {numField("rr", "Dech", "/min")}
          {numField("spo2", "SpO₂", "%")}
          {numField("temp", "Teplota", "°C")}
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5" checked={o2} onChange={(e) => setO2(e.target.checked)} />
          Pacient dostává kyslík
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Vědomí (ACVPU)</span>
          <select className={INPUT} value={avpu} onChange={(e) => setAvpu(e.target.value as Avpu | "")}>
            <option value="">– vyberte –</option>
            {AVPU.map((a) => (
              <option key={a.v} value={a.v}>
                {a.label}
              </option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend className="text-sm font-semibold">Bolest (0 = žádná, 10 = nejhorší)</legend>
          <div className="mt-1 grid grid-cols-6 gap-1">
            {Array.from({ length: 11 }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={pain === i}
                onClick={() => setPain(pain === i ? undefined : i)}
                className={`h-10 rounded border text-base tabular-nums ${pain === i ? "border-sky-800 bg-sky-800 font-bold text-white" : "border-slate-400 bg-white hover:bg-slate-100"}`}
              >
                {i}
              </button>
            ))}
          </div>
        </fieldset>

        <div aria-live="polite" className="rounded-md border border-slate-300 bg-slate-50 p-2 text-sm">
          {preview ? (
            <p className="flex items-center gap-2">
              <span className="font-semibold">NEWS2:</span> <NewsChip total={preview.total} level={preview.level} /> {NEWS_LABEL[preview.level]}
            </p>
          ) : (
            <p className="text-slate-700">NEWS2 se spočítá, až vyplníte tlak, puls, dech, SpO₂, teplotu a vědomí.</p>
          )}
        </div>

        <FieldError>{error}</FieldError>

        <div className="flex gap-2 pt-1">
          <button type="submit" className={`${NIS_PRIMARY} flex-1`}>
            Uložit záznam
          </button>
          <button type="button" className={NIS_SECONDARY} onClick={onCancel}>
            Zrušit
          </button>
        </div>
      </form>

      {odd && (
        <OddDialog
          items={odd.map((o) => `${FIELDS[o.key].label}: ${fmtNum(o.value, FIELDS[o.key].decimals ?? 0)} ${FIELDS[o.key].unit}`)}
          onFix={() => setOdd(null)}
          onConfirm={() => {
            setOdd(null);
            trySave(true);
          }}
        />
      )}
    </SidePanel>
  );
}

/** Scenario 6.50: an implausible value must be corrected or explicitly confirmed. */
function OddDialog({ items, onFix, onConfirm }: { items: string[]; onFix(): void; onConfirm(): void }) {
  return (
    <Modal title="Zkontrolujte hodnotu" alert onClose={onFix}>
      <p className="text-base">Tato hodnota je neobvyklá. Možná jde o překlep:</p>
      <ul className="my-3 list-disc pl-6 text-base font-bold">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${NIS_PRIMARY} flex-1`} onClick={onFix}>
          Opravit hodnotu
        </button>
        <button type="button" className={NIS_SECONDARY} onClick={onConfirm}>
          Hodnota je správná
        </button>
      </div>
    </Modal>
  );
}

// ---------- NEWS2 alert (P.173, P.177, scénář 15.3) ----------

const PART_LABEL: Record<keyof News["parts"], string> = {
  rr: "Dech",
  spo2: "SpO₂",
  o2: "Kyslík",
  sys: "Krevní tlak",
  pulse: "Puls",
  avpu: "Vědomí",
  temp: "Teplota",
};

export function NewsAlert({ news, onInform, onLater }: { news: News; onInform(): void; onLater(): void }) {
  return (
    <Modal title={`Varování: NEWS2 ${news.total} – ${NEWS_LABEL[news.level]}`} alert>
      <p className="text-base">
        Stav pacienta se zhoršuje. Doporučený postup podle nemocniční metodiky: <strong>ihned informujte lékaře</strong> a měřte častěji.
      </p>
      <table className="my-3 w-full text-sm">
        <tbody>
          {(Object.keys(news.parts) as (keyof News["parts"])[])
            .filter((k) => news.parts[k] > 0)
            .map((k) => (
              <tr key={k} className="border-b border-slate-200">
                <td className="py-1">{PART_LABEL[k]}</td>
                <td className="py-1 text-right font-bold tabular-nums">{news.parts[k]} b.</td>
              </tr>
            ))}
        </tbody>
      </table>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${NIS_PRIMARY} flex-1 bg-red-700 hover:bg-red-800`} onClick={onInform}>
          Informovat lékaře ({DOCTOR})
        </button>
        <button type="button" className={NIS_SECONDARY} onClick={onLater}>
          Zavřít
        </button>
      </div>
    </Modal>
  );
}

// ---------- entry detail and correction (P.551, P.506) ----------

const CORRECT_FIELDS: { k: NumKey; label: string }[] = [
  { k: "sys", label: "Tlak horní" },
  { k: "dia", label: "Tlak dolní" },
  { k: "pulse", label: "Puls" },
  { k: "rr", label: "Dech" },
  { k: "spo2", label: "SpO₂" },
  { k: "temp", label: "Teplota" },
  { k: "pain", label: "Bolest" },
];
const REASONS = ["Chyba při zápisu (překlep)", "Pacient přeměřen", "Zapsáno k jinému času", "Jiný důvod"];

export function EntryDialog({
  entries,
  onClose,
  onCorrect,
  onInvalidate,
}: {
  entries: Entry[];
  onClose(): void;
  onCorrect(id: string, k: NumKey, value: number, reason: string): void;
  onInvalidate(id: string, reason: string): void;
}) {
  const [sel, setSel] = useState(entries[entries.length - 1].id);
  const e = entries.find((x) => x.id === sel) ?? entries[entries.length - 1];
  const [mode, setMode] = useState<"view" | "correct" | "invalidate">("view");
  const [field, setField] = useState<NumKey>("temp");
  const [value, setValue] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const n = news2(e.v);

  const valueOf = (k: NumKey) => {
    const v = e.v[k as keyof Vitals] as number | undefined;
    return v === undefined ? "–" : fmtNum(v, k === "temp" ? 1 : 0);
  };

  function saveCorrection() {
    const v = parseNum(value);
    if (v === undefined || Number.isNaN(v)) return setError("Napište novou hodnotu číslem.");
    if (assess(field, v) === "implausible") return setError(`${FIELDS[field].label}: hodnota ${value} je mimo možný rozsah (${FIELDS[field].min}–${FIELDS[field].max}).`);
    if (!reason) return setError("Vyberte důvod opravy. Bez důvodu nejde opravu uložit.");
    onCorrect(e.id, field, v, reason);
    setMode("view");
    setValue("");
    setReason("");
    setError("");
  }

  return (
    <Modal title={`Měření ${fmtDate(dayOf(e.t))} ${fmtTime(e.t)}`} onClose={onClose} wide>
      {entries.length > 1 && (
        <div role="tablist" aria-label="Měření v tomto sloupci" className="mb-3 flex gap-1">
          {entries.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={x.id === e.id}
              onClick={() => {
                setSel(x.id);
                setMode("view");
              }}
              className={`min-h-10 rounded-md border px-3 text-sm tabular-nums ${x.id === e.id ? "border-sky-800 bg-sky-800 text-white" : "border-slate-400"}`}
            >
              {fmtTime(x.t)}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <table className="w-full text-base">
          <tbody>
            {CORRECT_FIELDS.map(({ k, label }) => (
              <tr key={k} className="border-b border-slate-200">
                <td className="py-1 text-slate-700">{label}</td>
                <td className="py-1 text-right font-semibold tabular-nums">
                  {valueOf(k)} <span className="text-sm font-normal text-slate-600">{FIELDS[k].unit}</span>
                  {e.history.some((h) => h.field === k) && <span className="ml-1 text-sm text-slate-600">✎ opraveno</span>}
                </td>
              </tr>
            ))}
            <tr className="border-b border-slate-200">
              <td className="py-1 text-slate-700">Vědomí</td>
              <td className="py-1 text-right font-semibold">{e.v.avpu ?? "–"}</td>
            </tr>
            <tr>
              <td className="py-1 text-slate-700">NEWS2</td>
              <td className="py-1 text-right">
                <NewsChip total={n?.total} level={n?.level} /> {n && <span className="text-sm">{NEWS_LABEL[n.level]}</span>}
              </td>
            </tr>
          </tbody>
        </table>
        <div className="space-y-1 text-sm">
          <p>
            <span className="text-slate-600">Zapsal(a):</span> <strong>{e.by}</strong>
          </p>
          <p>
            <span className="text-slate-600">Změřeno:</span> {fmtDateTime(e.t)}
          </p>
          <p>
            <span className="text-slate-600">Zapsáno:</span> {fmtDateTime(e.enteredAt)}
          </p>
          <p>
            <span className="text-slate-600">Zdroj:</span> {e.source}
          </p>
          {e.history.length > 0 && (
            <div className="mt-2 rounded-md bg-slate-100 p-2">
              <p className="font-semibold">Historie změn</p>
              <ul className="mt-1 space-y-1">
                {e.history.map((h, i) => (
                  <li key={i}>
                    {fmtDateTime(h.at)} · {h.by}: {FIELDS[h.field as NumKey]?.label ?? h.field} <s>{h.from}</s> → <strong>{h.to}</strong> ({h.reason})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {mode === "view" && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={NIS_PRIMARY} onClick={() => setMode("correct")}>
            ✎ Opravit hodnotu
          </button>
          <button type="button" className={NIS_SECONDARY} onClick={() => setMode("invalidate")}>
            Zneplatnit celý záznam
          </button>
          <button type="button" className={`${NIS_SECONDARY} ml-auto`} onClick={onClose}>
            Zavřít
          </button>
        </div>
      )}

      {mode === "correct" && (
        <div className="mt-4 rounded-md border border-slate-300 p-3">
          <p className="mb-2 text-sm text-slate-700">Původní hodnota zůstane v historii. Uvidí se, kdo a proč ji změnil.</p>
          <div className="grid gap-2 sm:grid-cols-3">
            <label className="block">
              <span className="text-sm font-semibold">Co opravujete</span>
              <select className={INPUT} value={field} onChange={(x) => setField(x.target.value as NumKey)}>
                {CORRECT_FIELDS.map((f) => (
                  <option key={f.k} value={f.k}>
                    {f.label} (nyní {valueOf(f.k)})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-semibold">Správná hodnota</span>
              <input className={INPUT} inputMode="decimal" value={value} onChange={(x) => setValue(x.target.value)} />
            </label>
            <label className="block">
              <span className="text-sm font-semibold">Důvod opravy</span>
              <select className={INPUT} value={reason} onChange={(x) => setReason(x.target.value)}>
                <option value="">– vyberte –</option>
                {REASONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
          </div>
          <FieldError>{error}</FieldError>
          <div className="mt-3 flex gap-2">
            <button type="button" className={NIS_PRIMARY} onClick={saveCorrection}>
              Uložit opravu
            </button>
            <button type="button" className={NIS_SECONDARY} onClick={() => setMode("view")}>
              Zpět
            </button>
          </div>
        </div>
      )}

      {mode === "invalidate" && (
        <div className="mt-4 rounded-md border border-red-700 p-3">
          <p className="mb-2 text-sm">Zneplatněný záznam zmizí z teplotky, ale v historii zůstane. Použijte jen u záznamu, který vůbec neměl vzniknout (např. jiný pacient).</p>
          <label className="block">
            <span className="text-sm font-semibold">Důvod</span>
            <select className={INPUT} value={reason} onChange={(x) => setReason(x.target.value)}>
              <option value="">– vyberte –</option>
              <option>Zapsáno k jinému pacientovi</option>
              <option>Duplicitní záznam</option>
              <option>Jiný důvod</option>
            </select>
          </label>
          <FieldError>{error}</FieldError>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className={`${NIS_PRIMARY} bg-red-700 hover:bg-red-800`}
              onClick={() => (reason ? onInvalidate(e.id, reason) : setError("Vyberte důvod zneplatnění."))}
            >
              Zneplatnit záznam
            </button>
            <button type="button" className={NIS_SECONDARY} onClick={() => setMode("view")}>
              Zpět
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

// ---------- medication (P.571, scénáře 11.8, 11.9, 11.25) ----------

export function DoseDialog({ dose, onClose, onGive, onNotGive }: { dose: Dose; onClose(): void; onGive(): void; onNotGive(reason: string): void }) {
  const d = drug(dose.drugId);
  const [verified, setVerified] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [notGiven, setNotGiven] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  return (
    <Modal title={`${d.name} – ${fmtDate(dayOf(dose.t))} ${fmtTime(dose.t)}`} onClose={onClose}>
      <p className="text-base">
        <strong>{d.name}</strong>, {d.detail}
      </p>
      <p className="text-sm text-slate-700">
        Naordinoval: {DOCTOR} · čas podání {fmtTime(dose.t)}
      </p>

      {dose.status !== "planned" ? (
        <div className={`mt-3 rounded-md border p-3 ${dose.status === "given" ? "border-emerald-700 bg-emerald-50" : "border-red-700 bg-red-50"}`}>
          <p className="font-semibold">{dose.status === "given" ? "✓ Podáno" : `✗ Nepodáno – ${dose.reason}`}</p>
          <p className="text-sm">
            {dose.by} · {dose.at !== undefined ? fmtDateTime(dose.at) : ""}
          </p>
        </div>
      ) : (
        <ol className="mt-3 space-y-3">
          <li>
            <p className="text-sm font-semibold">1. Ověřte pacienta podle náramku</p>
            {verified ? (
              <p className="mt-1 rounded-md border border-emerald-700 bg-emerald-50 p-2 text-sm">
                ✓ Náramek: {PATIENT.surname} {PATIENT.name}, {PATIENT.id} – shoda s ordinací
              </p>
            ) : (
              <button
                type="button"
                className={`${NIS_SECONDARY} mt-1 w-full`}
                disabled={scanning}
                onClick={() => {
                  setScanning(true);
                  window.setTimeout(() => {
                    setScanning(false);
                    setVerified(true);
                  }, 700);
                }}
              >
                {scanning ? "Načítám náramek…" : "▦ Načíst náramek čtečkou"}
              </button>
            )}
          </li>
          <li>
            <p className="text-sm font-semibold">2. Zapište podání</p>
            {!notGiven ? (
              <div className="mt-1 flex flex-wrap gap-2">
                <button type="button" className={`${NIS_PRIMARY} flex-1`} disabled={!verified} onClick={onGive}>
                  ✓ Lék podán
                </button>
                <button type="button" className={NIS_SECONDARY} disabled={!verified} onClick={() => setNotGiven(true)}>
                  ✗ Lék nebyl podán
                </button>
              </div>
            ) : (
              <fieldset className="mt-1">
                <legend className="text-sm">Proč lék nebyl podán?</legend>
                <div className="mt-1 space-y-1">
                  {NOT_GIVEN_REASONS.map((r) => (
                    <label key={r} className="flex min-h-10 items-center gap-2 rounded-md border border-slate-300 px-2 text-base">
                      <input type="radio" name="reason" className="size-5" checked={reason === r} onChange={() => setReason(r)} />
                      {r}
                    </label>
                  ))}
                </div>
                <FieldError>{error}</FieldError>
                <div className="mt-2 flex gap-2">
                  <button type="button" className={`${NIS_PRIMARY} flex-1`} onClick={() => (reason ? onNotGive(reason) : setError("Vyberte důvod."))}>
                    Uložit
                  </button>
                  <button type="button" className={NIS_SECONDARY} onClick={() => setNotGiven(false)}>
                    Zpět
                  </button>
                </div>
                <p className="mt-2 text-xs text-slate-700">Ošetřující lékař dostane upozornění automaticky.</p>
              </fieldset>
            )}
            {!verified && <p className="mt-1 text-xs text-slate-700">Tlačítka se zpřístupní po ověření pacienta.</p>}
          </li>
        </ol>
      )}
    </Modal>
  );
}

// ---------- height / weight (P.568, P.597) ----------

export function BioDialog({ state, onClose, onSave }: { state: ChartState; onClose(): void; onSave(kg: number, source: string, confirmedOdd: boolean): void }) {
  const [kg, setKg] = useState("");
  const [source, setSource] = useState("zvážen");
  const [error, setError] = useState("");
  const [odd, setOdd] = useState(false);
  const v = parseNum(kg);
  const valid = v !== undefined && !Number.isNaN(v);

  function save(confirmed: boolean) {
    if (!valid) return setError("Napište hmotnost číslem v kilogramech, například 84,5.");
    if (assess("weight", v) === "implausible" && !confirmed) return setOdd(true);
    onSave(v!, source, confirmed);
  }

  return (
    <Modal title="Výška a hmotnost" onClose={onClose}>
      <p className="text-sm text-slate-700">
        Poslední hmotnost: <strong>{fmtNum(state.bio.weight, 1)} kg</strong> ({fmtDate(dayOf(state.bio.weightAt))}, {state.bio.weightSource}, {state.bio.weightBy}) · výška{" "}
        {state.bio.height} cm
      </p>
      <form
        className="mt-3 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          save(false);
        }}
      >
        <label className="block">
          <span className="text-sm font-semibold">Nová hmotnost (kg)</span>
          <input className={INPUT} inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value)} />
        </label>
        <fieldset>
          <legend className="text-sm font-semibold">Jak byla zjištěna</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {["zvážen", "odhad", "z dokumentace"].map((s) => (
              <label key={s} className="flex min-h-10 items-center gap-2 rounded-md border border-slate-300 px-3">
                <input type="radio" name="src" className="size-5" checked={source === s} onChange={() => setSource(s)} />
                {s}
              </label>
            ))}
          </div>
        </fieldset>
        <p className="text-sm" aria-live="polite">
          BMI: <strong>{valid && v! > 0 ? fmtNum(bmi(state.bio.height, v!), 1) : "–"}</strong> (spočítá se samo)
        </p>
        <FieldError>{error}</FieldError>
        <div className="flex gap-2">
          <button type="submit" className={`${NIS_PRIMARY} flex-1`}>
            Uložit hmotnost
          </button>
          <button type="button" className={NIS_SECONDARY} onClick={onClose}>
            Zrušit
          </button>
        </div>
      </form>
      {odd && (
        <OddDialog
          items={[`Hmotnost: ${kg} kg`]}
          onFix={() => setOdd(false)}
          onConfirm={() => {
            setOdd(false);
            save(true);
          }}
        />
      )}
    </Modal>
  );
}

// ---------- fluid balance (P.427, P.512–P.518, scénář 9.2) ----------

export function BalancePanel({
  state,
  onClose,
  onAdd,
  onCloseDay,
}: {
  state: ChartState;
  onClose(): void;
  onAdd(dir: "in" | "out", kind: string, ml: number, t: number): void;
  onCloseDay(): void;
}) {
  const b = balanceOfDay(state, 0);
  const closed = state.closedDays[0];
  const [dir, setDir] = useState<"in" | "out">("in");
  const [kind, setKind] = useState<string>(FLUID_KINDS.in[0]);
  const [ml, setMl] = useState("");
  const [clock, setClock] = useState(fmtTime(NOW));
  const [error, setError] = useState("");
  const [confirmClose, setConfirmClose] = useState(false);

  function add() {
    setError("");
    const v = parseNum(ml);
    if (v === undefined || Number.isNaN(v) || v <= 0) return setError("Napište množství v mililitrech, například 250.");
    if (v > 5000) return setError("Tolik najednou není možné. Zkontrolujte množství (zadává se v mililitrech).");
    const m = parseClock(clock);
    if (m === null || m > NOW) return setError(`Napište čas ve tvaru 13:30, nejpozději ${fmtTime(NOW)}.`);
    onAdd(dir, kind, Math.round(v), m);
    setMl("");
  }

  return (
    <SidePanel title={`Bilance tekutin – ${fmtDate(0)}`} onClose={onClose}>
      <div className="grid grid-cols-3 gap-1 text-center">
        <Stat label="Příjem" value={`${b.intake} ml`} />
        <Stat label="Výdej" value={`${b.output} ml`} />
        <Stat label="Bilance" value={`${fmtSigned(b.balance)} ml`} strong />
      </div>
      <p className="mt-1 text-xs text-slate-700">Od přijetí celkem: {fmtSigned(cumulativeBalance(state))} ml</p>
      {b.output - b.intake > 1000 && (
        <p role="alert" className="mt-2 rounded-md border border-red-700 bg-red-50 p-2 text-sm font-semibold text-red-800">
          ⚠ Výdej převyšuje příjem o víc než 1000 ml. Informujte lékaře.
        </p>
      )}

      <ul className="mt-3 divide-y divide-slate-200 text-sm">
        {b.list.map((f) => (
          <li key={f.id} className="flex items-center gap-2 py-1">
            <span className="w-11 tabular-nums">{fmtTime(f.t)}</span>
            <span className="flex-1">
              {f.kind}
              {f.auto && <span className="block text-xs text-slate-600">⚙ automaticky z podaného léku</span>}
            </span>
            <span className={`font-semibold tabular-nums ${f.dir === "out" ? "text-slate-900" : "text-sky-900"}`}>
              {f.dir === "in" ? "+" : "−"}
              {f.ml}
            </span>
          </li>
        ))}
      </ul>

      {closed ? (
        <p className="mt-3 rounded-md border border-emerald-700 bg-emerald-50 p-2 text-sm">
          ✓ Bilance uzavřena {fmtTime(closed.at)}, {closed.by}. Další zápisy už nejdou přidat.
        </p>
      ) : (
        <>
          <form
            className="mt-3 space-y-2 rounded-md border border-slate-300 p-2"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <p className="text-sm font-semibold">Přidat zápis</p>
            <div role="radiogroup" aria-label="Příjem nebo výdej" className="grid grid-cols-2 gap-1">
              {(["in", "out"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  role="radio"
                  aria-checked={dir === d}
                  onClick={() => {
                    setDir(d);
                    setKind(FLUID_KINDS[d][0]);
                  }}
                  className={`min-h-10 rounded-md border text-base ${dir === d ? "border-sky-800 bg-sky-800 font-bold text-white" : "border-slate-400 bg-white"}`}
                >
                  {d === "in" ? "＋ Příjem" : "− Výdej"}
                </button>
              ))}
            </div>
            <label className="block">
              <span className="text-sm">Druh</span>
              <select className={INPUT} value={kind} onChange={(e) => setKind(e.target.value)}>
                {FLUID_KINDS[dir].map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <div className="flex gap-2">
              <label className="block flex-1">
                <span className="text-sm">Množství (ml)</span>
                <input className={INPUT} inputMode="numeric" value={ml} onChange={(e) => setMl(e.target.value)} />
              </label>
              <label className="block w-24">
                <span className="text-sm">Čas</span>
                <input className={INPUT} value={clock} onChange={(e) => setClock(e.target.value)} />
              </label>
            </div>
            <FieldError>{error}</FieldError>
            <button type="submit" className={`${NIS_SECONDARY} w-full`}>
              Přidat do bilance
            </button>
          </form>
          <button type="button" className={`${NIS_PRIMARY} mt-3 w-full`} onClick={() => setConfirmClose(true)}>
            Uzavřít dnešní bilanci
          </button>
        </>
      )}

      {confirmClose && (
        <Modal title="Uzavřít bilanci?" onClose={() => setConfirmClose(false)}>
          <p className="text-base">
            Dnes: příjem {b.intake} ml, výdej {b.output} ml, bilance <strong>{fmtSigned(b.balance)} ml</strong>.
          </p>
          <p className="mt-2 text-sm text-slate-700">Po uzavření už do dnešní bilance nepůjde nic přidat. Zkontrolujte, že je vše zapsané.</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className={`${NIS_PRIMARY} flex-1`}
              onClick={() => {
                setConfirmClose(false);
                onCloseDay();
              }}
            >
              Uzavřít
            </button>
            <button type="button" className={NIS_SECONDARY} onClick={() => setConfirmClose(false)}>
              Ještě ne
            </button>
          </div>
        </Modal>
      )}
    </SidePanel>
  );
}

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`rounded-md border p-1 ${strong ? "border-sky-800 bg-sky-50" : "border-slate-300"}`}>
      <p className="text-xs text-slate-700">{label}</p>
      <p className="text-base font-bold tabular-nums">{value}</p>
    </div>
  );
}

// ---------- default side panel: shift tasks + balance (P.544, P.579) ----------

export function ShiftPanel({
  state,
  onMeasure,
  onBalance,
  onDose,
  onBio,
}: {
  state: ChartState;
  onMeasure(t: number): void;
  onBalance(): void;
  onDose(d: Dose): void;
  onBio(): void;
}) {
  const allMissing = Array.from({ length: 6 }, (_, i) => i * 240).filter((s) => slotState(state, s).state === "missing");
  const due = slotState(state, slotStart(NOW)).state === "due";
  const paraNow = state.doses.find((d) => d.id === "para0-14")!;
  const weighedToday = dayOf(state.bio.weightAt) === 0;
  const closed = !!state.closedDays[0];
  const b = balanceOfDay(state, 0);

  const item = (done: boolean, text: string, sub: string, action?: () => void, urgent = false) => (
    <li className={`flex items-center gap-2 rounded-md border p-2 ${done ? "border-slate-200 text-slate-600" : urgent ? "border-amber-700 bg-amber-50" : "border-slate-300"}`}>
      <span aria-hidden className="w-5 text-center text-lg">
        {done ? "✓" : urgent ? "!" : "○"}
      </span>
      <span className="flex-1 text-sm">
        <span className={`block font-semibold ${done ? "line-through" : ""}`}>{text}</span>
        <span className="block text-xs">{sub}</span>
      </span>
      {!done && action && (
        <button type="button" onClick={action} className="min-h-10 rounded-md border border-slate-500 bg-white px-2 text-sm font-semibold hover:bg-slate-100">
          Otevřít
        </button>
      )}
      <span className="sr-only">{done ? "splněno" : "čeká"}</span>
    </li>
  );

  return (
    <SidePanel title="Úkoly směny" guide="shift">
      <ul className="space-y-2">
        {allMissing.map((s) => (
          <div key={s}>{item(false, `Doplnit měření ${fmtTime(s + 120)}`, "Fyziologické funkce á 4 h – chybí", () => onMeasure(s + 120), true)}</div>
        ))}
        {item(!due, "Měření 14:00", due ? "Fyziologické funkce á 4 h – na řadě" : "Zapsáno", () => onMeasure(NOW))}
        {item(paraNow.status !== "planned", "Paracetamol 14:00", paraNow.status === "planned" ? "Lék k podání" : paraNow.status === "given" ? "Podáno" : "Nepodáno", () => onDose(paraNow))}
        {item(weighedToday, "Zvážit pacienta", "1× denně", onBio)}
        {item(closed, "Uzavřít bilanci tekutin", "Na konci dne", onBalance)}
      </ul>

      <section data-guide="balance-today" className="mt-4 rounded-md border border-slate-300 p-2" aria-label="Bilance dnes">
        <h3 className="text-sm font-bold">Bilance dnes</h3>
        <dl className="mt-1 grid grid-cols-3 gap-1 text-center text-sm">
          <div>
            <dt className="text-xs text-slate-700">Příjem</dt>
            <dd className="font-bold tabular-nums">{b.intake}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-700">Výdej</dt>
            <dd className="font-bold tabular-nums">{b.output}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-700">Bilance</dt>
            <dd className="font-bold tabular-nums">{fmtSigned(b.balance)}</dd>
          </div>
        </dl>
        <p className="mt-1 text-xs text-slate-700">v mililitrech · {closed ? "uzavřeno" : "průběžně"}</p>
      </section>
    </SidePanel>
  );
}
