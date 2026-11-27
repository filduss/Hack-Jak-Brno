"use client";
// The chart itself (P.423): time axis, graph and value rows for a chosen number of days, one screen.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  ADMITTED,
  DAY,
  DRUGS,
  NEWS_LABEL,
  NOW,
  allFluids,
  assess,
  dayName,
  dayOf,
  fmtDate,
  fmtNum,
  fmtTime,
  news2,
  slotStart,
  slotState,
  slotsForDays,
  validEntries,
  weekday,
  type ChartState,
  type Dose,
  type Entry,
  type NumKey,
} from "./model";

const LABEL_W = 176;
const COL_MIN = 58;
const ROW_H = 26;
const GRAPH_H = 150;

const VITAL_ROWS: { key: string; label: string; unit: string }[] = [
  { key: "tk", label: "Krevní tlak", unit: "mmHg" },
  { key: "pulse", label: "Puls", unit: "/min" },
  { key: "rr", label: "Dech", unit: "/min" },
  { key: "spo2", label: "SpO₂", unit: "%" },
  { key: "temp", label: "Teplota", unit: "°C" },
  { key: "avpu", label: "Vědomí", unit: "ACVPU" },
  { key: "pain", label: "Bolest", unit: "0–10" },
  { key: "news", label: "NEWS2", unit: "skóre" },
];

export function ChartGrid({
  state,
  days,
  showGraph,
  onSlot,
  onDose,
  onFluids,
}: {
  state: ChartState;
  days: number;
  showGraph: boolean;
  onSlot(start: number, entries: Entry[]): void;
  onDose(d: Dose): void;
  onFluids(): void;
}) {
  const slots = slotsForDays(days);
  const first = slots[0];
  const n = slots.length;
  const scroller = useRef<HTMLDivElement>(null);

  // Show the newest columns first (the end of today).
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [days]);

  // Row plan.
  let r = 1;
  const rowDate = r++;
  const rowTime = r++;
  const rowGraph = showGraph ? r++ : -1;
  const rowVitals = r;
  r += VITAL_ROWS.length;
  const rowIn = r++;
  const rowOut = r++;
  const rowDrugs = DRUGS.map(() => r++);
  const templateRows = [26, 30, ...(showGraph ? [GRAPH_H] : []), ...VITAL_ROWS.map(() => ROW_H), ROW_H, ROW_H, ...DRUGS.map(() => 34)]
    .map((h) => `${h}px`)
    .join(" ");

  const fluids = allFluids(state);
  const nowCol = slots.indexOf(slotStart(NOW));

  const label = (row: number, children: ReactNode, opts: { span?: number; guide?: string; className?: string } = {}) => (
    <div
      key={`label-${row}`}
      data-guide={opts.guide}
      className={`sticky left-0 z-10 flex items-center border-r border-b border-slate-300 bg-slate-50 px-2 text-sm ${opts.className ?? ""}`}
      style={{ gridRow: opts.span ? `${row} / span ${opts.span}` : row, gridColumn: 1 }}
    >
      {children}
    </div>
  );

  return (
    <div ref={scroller} className="min-h-0 flex-1 overflow-auto bg-white" data-chart-scroller>
      <div
        className="grid"
        style={{ gridTemplateColumns: `${LABEL_W}px repeat(${n}, minmax(${COL_MIN}px, 1fr))`, gridTemplateRows: templateRows, minWidth: LABEL_W + n * COL_MIN }}
      >
        {/* Dates */}
        {label(rowDate, <span className="font-semibold">Datum</span>)}
        {Array.from({ length: days }, (_, i) => {
          const day = dayOf(first) + i;
          return (
            <div
              key={day}
              className={`flex items-center justify-center border-b border-l-2 border-slate-300 border-l-slate-500 text-sm font-semibold ${day === 0 ? "bg-sky-50" : "bg-slate-50"}`}
              style={{ gridRow: rowDate, gridColumn: `${2 + i * 6} / span 6` }}
            >
              {dayName(day)} · {day === 0 ? weekday(day) + " " : ""}
              {fmtDate(day)}
            </div>
          );
        })}

        {/* Times */}
        {label(rowTime, <span className="font-semibold">Čas (po 4 hod.)</span>, { guide: "time" })}
        {slots.map((s, i) => (
          <div
            key={s}
            className={`flex items-center justify-center border-b border-slate-300 text-sm tabular-nums ${i % 6 === 0 ? "border-l-2 border-l-slate-500" : "border-l"} ${
              i === nowCol ? "bg-sky-700 font-bold text-white" : ""
            }`}
            style={{ gridRow: rowTime, gridColumn: i + 2 }}
          >
            {i === nowCol && <span aria-hidden>▼&nbsp;</span>}
            {fmtTime(s + 120)}
            {i === nowCol && <span className="sr-only"> (právě teď)</span>}
          </div>
        ))}

        {/* Graph */}
        {showGraph && (
          <>
            {label(rowGraph, <GraphAxis />, { className: "!items-stretch !p-0" })}
            <div data-guide="graph" className="relative border-b border-slate-300" style={{ gridRow: rowGraph, gridColumn: `2 / span ${n}` }}>
              <Graph state={state} first={first} days={days} />
            </div>
          </>
        )}

        {/* Vital rows: labels */}
        {VITAL_ROWS.map((row, i) =>
          label(
            rowVitals + i,
            <>
              <span className="font-semibold">{row.label}</span>
              <span className="ml-auto text-xs text-slate-600">{row.unit}</span>
            </>,
          ),
        )}

        {/* Vital rows: one button per column */}
        {slots.map((s, i) => (
          <VitalColumn key={s} state={state} start={s} col={i + 2} row={rowVitals} dayStart={i % 6 === 0} onOpen={onSlot} />
        ))}

        {/* Fluids */}
        {label(
          rowIn,
          <>
            <span className="font-semibold">Příjem</span>
            <span className="ml-auto text-xs text-slate-600">ml</span>
          </>,
          { guide: "fluids", className: "border-t-2 border-t-slate-400" },
        )}
        {label(
          rowOut,
          <>
            <span className="font-semibold">Výdej</span>
            <span className="ml-auto text-xs text-slate-600">ml</span>
          </>,
        )}
        {slots.map((s, i) => {
          const inCol = fluids.filter((f) => slotStart(f.t) === s);
          const sum = (dir: "in" | "out") => inCol.filter((f) => f.dir === dir).reduce((a, f) => a + f.ml, 0);
          const cell = (row: number, v: number, top: boolean) => (
            <div
              key={`${s}-${row}`}
              data-guide="fluids"
              onClick={onFluids}
              className={`flex items-center justify-center border-b border-slate-200 text-sm tabular-nums ${i % 6 === 0 ? "border-l-2 border-l-slate-500" : "border-l border-l-slate-200"} ${
                top ? "border-t-2 border-t-slate-400" : ""
              }`}
              style={{ gridRow: row, gridColumn: i + 2 }}
            >
              {v ? v : ""}
            </div>
          );
          return [cell(rowIn, sum("in"), true), cell(rowOut, sum("out"), false)];
        })}

        {/* Medication rows */}
        {DRUGS.map((d, di) =>
          label(
            rowDrugs[di],
            <span className="leading-tight">
              <span className="block font-semibold">{d.name}</span>
              <span className="block text-xs text-slate-600">{d.detail}</span>
            </span>,
            { guide: di === 0 ? "meds" : undefined, className: di === 0 ? "border-t-2 border-t-slate-400" : "" },
          ),
        )}
        {DRUGS.map((d, di) =>
          slots.map((s, i) => {
            const doses = state.doses.filter((x) => x.drugId === d.id && slotStart(x.t) === s);
            return (
              <div
                key={`${d.id}-${s}`}
                className={`flex items-center justify-center gap-1 border-b border-slate-200 p-0.5 ${i % 6 === 0 ? "border-l-2 border-l-slate-500" : "border-l border-l-slate-200"} ${
                  di === 0 ? "border-t-2 border-t-slate-400" : ""
                }`}
                style={{ gridRow: rowDrugs[di], gridColumn: i + 2 }}
              >
                {doses.map((x) => (
                  <DoseButton key={x.id} dose={x} onClick={() => onDose(x)} />
                ))}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}

// ---------- vital column ----------

function VitalColumn({
  state,
  start,
  col,
  row,
  dayStart,
  onOpen,
}: {
  state: ChartState;
  start: number;
  col: number;
  row: number;
  dayStart: boolean;
  onOpen(start: number, entries: Entry[]): void;
}) {
  const { state: st, entries } = slotState(state, start);
  const pos = { gridRow: `${row} / span ${VITAL_ROWS.length}`, gridColumn: col };
  const border = dayStart ? "border-l-2 border-l-slate-500" : "border-l border-l-slate-200";
  const time = fmtTime(start + 120);

  if (st === "before") return <div className={`${border} bg-slate-100`} style={pos} aria-hidden />;

  if (st !== "done") {
    const look = {
      missing: { guide: "cell-missing", cls: "border-[3px] border-dashed border-amber-600 bg-amber-50 text-amber-900", big: "chybí", small: "doplnit ＋", aria: `Chybí měření v ${time}. Doplnit.` },
      due: { guide: "cell-due", cls: "border-[3px] border-sky-700 bg-sky-50 text-sky-900", big: "změřit", small: "nyní ＋", aria: `Měření v ${time} je na řadě. Zapsat.` },
      planned: { guide: "cell-planned", cls: "border border-slate-300 bg-white text-slate-500", big: "plán", small: "", aria: `Naplánované měření v ${time}.` },
    }[st];
    return (
      <div className={`${border} p-1`} style={pos}>
        <button
          type="button"
          data-guide={look.guide}
          aria-label={look.aria}
          disabled={st === "planned"}
          onClick={() => onOpen(start, [])}
          className={`flex h-full w-full flex-col items-center justify-center gap-1 rounded-md text-center ${look.cls} ${st !== "planned" ? "hover:brightness-95" : "cursor-default"}`}
        >
          <span className="text-sm font-bold">{look.big}</span>
          <span className="text-sm tabular-nums">{time}</span>
          {look.small && <span className="text-xs font-semibold">{look.small}</span>}
        </button>
      </div>
    );
  }

  const e = entries[entries.length - 1];
  const nws = news2(e.v);
  const edited = (k: string) => e.history.some((h) => h.field === k);
  const aria = `Měření ${fmtDate(dayOf(e.t))} ${fmtTime(e.t)}: tlak ${e.v.sys ?? "–"}/${e.v.dia ?? "–"}, puls ${e.v.pulse ?? "–"}, dech ${e.v.rr ?? "–"}, saturace ${
    e.v.spo2 ?? "–"
  } %, teplota ${e.v.temp !== undefined ? fmtNum(e.v.temp, 1) : "–"}, NEWS2 ${nws ? `${nws.total}, ${NEWS_LABEL[nws.level]}` : "nelze spočítat"}${
    entries.length > 1 ? `. V tomto sloupci jsou ${entries.length} měření` : ""
  }. Otevřít detail.`;

  return (
    <button
      type="button"
      data-guide="cell-done"
      aria-label={aria}
      onClick={() => onOpen(start, entries)}
      className={`relative grid text-sm tabular-nums hover:bg-sky-50 ${border}`}
      style={{ ...pos, gridTemplateRows: `repeat(${VITAL_ROWS.length}, ${ROW_H}px)` }}
    >
      <Cell>
        <Val k="sys" v={e.v.sys} edited={edited("sys")} />/<Val k="dia" v={e.v.dia} edited={edited("dia")} />
      </Cell>
      <Cell>
        <Val k="pulse" v={e.v.pulse} edited={edited("pulse")} />
      </Cell>
      <Cell>
        <Val k="rr" v={e.v.rr} edited={edited("rr")} />
      </Cell>
      <Cell>
        <Val k="spo2" v={e.v.spo2} edited={edited("spo2")} />
        {e.v.o2 && <span className="ml-0.5 text-xs">O₂</span>}
      </Cell>
      <Cell>
        <Val k="temp" v={e.v.temp} edited={edited("temp")} />
      </Cell>
      <Cell>
        <span className={e.v.avpu && e.v.avpu !== "A" ? "font-bold text-red-700" : ""}>{e.v.avpu ?? "–"}</span>
      </Cell>
      <Cell>
        <Val k="pain" v={e.v.pain} edited={edited("pain")} />
      </Cell>
      <Cell>
        <NewsChip total={nws?.total} level={nws?.level} />
      </Cell>
      {entries.length > 1 && (
        <span className="absolute top-0 right-0 rounded-bl bg-slate-700 px-1 text-[11px] leading-4 text-white" aria-hidden>
          {entries.length}×
        </span>
      )}
      {e.source === "z monitoru" && (
        <span className="absolute top-0 left-0 rounded-br bg-slate-200 px-1 text-[11px] leading-4 text-slate-700" aria-hidden title="Načteno z monitoru">
          M
        </span>
      )}
    </button>
  );
}

function Cell({ children }: { children: ReactNode }) {
  return <span className="flex items-center justify-center border-b border-slate-200 px-0.5 whitespace-nowrap">{children}</span>;
}

function Val({ k, v, edited }: { k: NumKey; v: number | undefined; edited?: boolean }) {
  if (v === undefined) return <span className="text-slate-400">–</span>;
  const c = assess(k, v);
  const mark = c === "high" ? "↑" : c === "low" ? "↓" : c === "implausible" ? "‼" : "";
  return (
    <span className={c === "ok" ? "" : "font-bold text-red-700"}>
      {fmtNum(v, k === "temp" ? 1 : 0)}
      {mark && <span aria-hidden>{mark}</span>}
      {edited && (
        <span aria-hidden className="ml-px text-xs text-slate-600">
          ✎
        </span>
      )}
    </span>
  );
}

export function NewsChip({ total, level, large = false }: { total?: number; level?: keyof typeof NEWS_LABEL; large?: boolean }) {
  if (total === undefined || !level) return <span className="text-slate-400">–</span>;
  const cls =
    level === "high"
      ? "bg-red-700 text-white"
      : level === "medium" || level === "lowMedium"
        ? "bg-amber-200 text-amber-950 ring-1 ring-amber-700"
        : "bg-transparent text-slate-900";
  const sym = level === "high" ? "‼" : level === "low" ? "" : "!";
  return (
    <span className={`inline-flex items-center rounded px-1.5 font-bold ${cls} ${large ? "text-base" : ""}`}>
      {total}
      {sym && <span aria-hidden>&nbsp;{sym}</span>}
    </span>
  );
}

function DoseButton({ dose, onClick }: { dose: Dose; onClick(): void }) {
  const due = dose.status === "planned" && dose.t <= NOW + 30;
  const look =
    dose.status === "given"
      ? { sym: "✓", cls: "border-emerald-700 bg-emerald-50 text-emerald-900", text: "podáno" }
      : dose.status === "notGiven"
        ? { sym: "✗", cls: "border-red-700 bg-red-50 text-red-800", text: "nepodáno" }
        : due
          ? { sym: "⏰", cls: "border-amber-700 bg-amber-100 text-amber-950 font-bold", text: "k podání" }
          : { sym: "○", cls: "border-slate-300 bg-white text-slate-500", text: "naplánováno" };
  return (
    <button
      type="button"
      data-guide="meds"
      onClick={onClick}
      aria-label={`${fmtTime(dose.t)} – ${look.text}`}
      className={`flex h-7 items-center gap-0.5 rounded border px-1 text-xs tabular-nums hover:brightness-95 ${look.cls}`}
    >
      <span aria-hidden>{look.sym}</span>
      {fmtTime(dose.t).slice(0, 2)}
    </button>
  );
}

// ---------- graph ----------

const yScale = (v: number, h: number) => h * (1 - (Math.min(200, Math.max(40, v)) - 40) / 160);
/** 1 °C = 20 mmHg/beats, 35 °C sits at 40: the classic paper teplotka alignment. */
const tempToScale = (t: number) => 40 + (t - 35) * 20;

function GraphAxis() {
  const ticks = [160, 120, 80, 40];
  return (
    <div className="relative h-full w-full">
      <span className="absolute top-1 left-2 text-xs font-semibold">TK / P</span>
      <span className="absolute top-1 right-2 text-xs font-semibold text-sky-800">°C</span>
      {ticks.map((t) => (
        <div key={t} className="absolute right-0 left-0 flex justify-between px-2 text-xs tabular-nums" style={{ top: Math.min(GRAPH_H - 16, Math.max(14, yScale(t, GRAPH_H) - 8)) }}>
          <span>{t}</span>
          <span className="text-sky-800">{35 + (t - 40) / 20}</span>
        </div>
      ))}
    </div>
  );
}

function Graph({ state, first, days }: { state: ChartState; first: number; days: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const h = GRAPH_H;
  const span = days * DAY;
  const x = (t: number) => ((t - first) / span) * w;
  const pts = validEntries(state)
    .filter((e) => e.t >= first && e.t <= NOW)
    .sort((a, b) => a.t - b.t);
  const pulse = pts.filter((e) => e.v.pulse !== undefined);
  const temp = pts.filter((e) => e.v.temp !== undefined);

  return (
    <div ref={box} className="absolute inset-0">
      {w > 0 && (
        <svg width={w} height={h} role="img" aria-label="Graf: puls, teplota a krevní tlak v čase">
          {/* normal temperature band 36–37,5 °C */}
          <rect x={0} width={w} y={yScale(tempToScale(37.5), h)} height={yScale(tempToScale(36), h) - yScale(tempToScale(37.5), h)} fill="#e0f2fe" />
          {[60, 80, 100, 120, 140, 160, 180].map((v) => (
            <line key={v} x1={0} x2={w} y1={yScale(v, h)} y2={yScale(v, h)} stroke="#e2e8f0" />
          ))}
          {Array.from({ length: days * 6 + 1 }, (_, i) => (
            <line key={i} x1={(i / (days * 6)) * w} x2={(i / (days * 6)) * w} y1={0} y2={h} stroke={i % 6 === 0 ? "#64748b" : "#e2e8f0"} strokeWidth={i % 6 === 0 ? 2 : 1} />
          ))}
          {/* admission */}
          {ADMITTED > first && <rect x={0} width={Math.max(0, x(ADMITTED))} y={0} height={h} fill="#f1f5f9" />}
          {/* blood pressure: vertical bar dia → sys */}
          {pts
            .filter((e) => e.v.sys !== undefined && e.v.dia !== undefined)
            .map((e) => (
              <g key={`bp-${e.id}`} stroke="#0f172a" strokeWidth={2}>
                <line x1={x(e.t)} x2={x(e.t)} y1={yScale(e.v.sys!, h)} y2={yScale(e.v.dia!, h)} />
                <line x1={x(e.t) - 4} x2={x(e.t) + 4} y1={yScale(e.v.sys!, h)} y2={yScale(e.v.sys!, h)} />
                <line x1={x(e.t) - 4} x2={x(e.t) + 4} y1={yScale(e.v.dia!, h)} y2={yScale(e.v.dia!, h)} />
              </g>
            ))}
          {/* pulse */}
          <polyline fill="none" stroke="#b91c1c" strokeWidth={2} points={pulse.map((e) => `${x(e.t)},${yScale(e.v.pulse!, h)}`).join(" ")} />
          {pulse.map((e) => (
            <circle key={`p-${e.id}`} cx={x(e.t)} cy={yScale(e.v.pulse!, h)} r={4} fill="#b91c1c" />
          ))}
          {/* temperature */}
          <polyline fill="none" stroke="#0369a1" strokeWidth={2} points={temp.map((e) => `${x(e.t)},${yScale(tempToScale(e.v.temp!), h)}`).join(" ")} />
          {temp.map((e) => {
            const cx = x(e.t);
            const cy = yScale(tempToScale(e.v.temp!), h);
            return (
              <g key={`t-${e.id}`} stroke="#0369a1" strokeWidth={2.5}>
                <line x1={cx - 4} x2={cx + 4} y1={cy - 4} y2={cy + 4} />
                <line x1={cx - 4} x2={cx + 4} y1={cy + 4} y2={cy - 4} />
              </g>
            );
          })}
          {/* now */}
          <line x1={x(NOW)} x2={x(NOW)} y1={0} y2={h} stroke="#0369a1" strokeDasharray="5 4" strokeWidth={2} />
          <text x={x(NOW) - 4} y={h - 6} textAnchor="end" fontSize={12} fill="#0c4a6e" fontWeight={700}>
            nyní {fmtTime(NOW)}
          </text>
        </svg>
      )}
      <div className="pointer-events-none absolute top-1 left-2 flex gap-3 rounded bg-white/90 px-2 py-0.5 text-xs">
        <span className="text-red-700">● puls</span>
        <span className="text-sky-800">× teplota</span>
        <span>┃ krevní tlak</span>
      </div>
    </div>
  );
}
