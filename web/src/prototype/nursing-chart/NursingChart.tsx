"use client";
// One-screen prototype of the nursing chart ("teplotka") of the future FN Brno NIS, with two layers on top:
// „Úkoly“ (practice tasks, checked by plain rules, nothing stored) and „Co znamená co“ (explain every control).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChartGrid, NewsChip } from "./ChartGrid";
import { GUIDE, guideIndex } from "./guide";
import {
  DOCTOR,
  ME,
  NEWS_LABEL,
  NOW,
  PATIENT,
  DAY,
  bmi,
  dayOf,
  fmtDate,
  fmtNum,
  fmtTime,
  initialState,
  latestEntry,
  news2,
  newsNeedsDoctor,
  slotStart,
  slotState,
  validEntries,
  weekday,
  type ChartState,
  type Dose,
  type NumKey,
  type Vitals,
} from "./model";
import { GuideOverlay, findGuideElement } from "./overlay";
import { BalancePanel, BioDialog, DoseDialog, EntryDialog, MeasurementForm, NewsAlert, Modal, NIS_PRIMARY, NIS_SECONDARY, ShiftPanel, type NewEntry } from "./panels";
import { TASKS, TASK_TIME_NOTE } from "./tasks";

type Side = { k: "shift" } | { k: "measure"; t: number; key: number } | { k: "balance" };
type ModalState = { k: "entry"; start: number } | { k: "dose"; id: string } | { k: "bio" } | { k: "news"; entryId: string } | { k: "print" };
type Mode = "tasks" | "guide";

export function NursingChart() {
  const [state, setState] = useState<ChartState>(initialState);
  const [side, setSide] = useState<Side>({ k: "shift" });
  const [modal, setModal] = useState<ModalState | null>(null);
  const [bellOpen, setBellOpen] = useState(false);
  const [days, setDays] = useState(2);
  const [showGraph, setShowGraph] = useState(true);
  const [toast, setToast] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveTick, setSaveTick] = useState(0);
  const [mode, setMode] = useState<Mode>("tasks");
  const [selected, setSelected] = useState<string>(GUIDE[0].id);
  const [hint, setHint] = useState<string | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null);

  const guide = mode === "guide";

  // ---------- feedback ----------
  const flash = useCallback((msg: string) => {
    setToast(msg);
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      setSaveTick((t) => t + 1);
    }, 600);
    window.setTimeout(() => setToast((t) => (t === msg ? "" : t)), 3500);
  }, []);

  const update = (fn: (s: ChartState) => ChartState) => setState(fn);

  // ---------- actions ----------
  const openMeasure = useCallback((t: number) => {
    setSide((prev) => ({ k: "measure", t: Math.min(t, NOW), key: (prev.k === "measure" ? prev.key : 0) + 1 }));
    setBellOpen(false);
  }, []);
  const openBalance = useCallback(() => {
    setSide({ k: "balance" });
    setBellOpen(false);
  }, []);

  function saveEntry(ne: NewEntry) {
    const id = `n${state.seq}`;
    update((s) => ({
      ...s,
      seq: s.seq + 1,
      entries: [...s.entries, { id, t: ne.t, v: ne.v, by: ME, source: ne.source, enteredAt: NOW, history: [], confirmedOdd: ne.confirmedOdd }],
    }));
    setSide({ k: "shift" });
    flash(`Měření ${fmtTime(ne.t)} uloženo.`);
    if (newsNeedsDoctor(news2(ne.v))) setModal({ k: "news", entryId: id });
  }

  function correct(id: string, k: NumKey, value: number, reason: string) {
    update((s) => ({
      ...s,
      entries: s.entries.map((e) => {
        if (e.id !== id) return e;
        const old = e.v[k as keyof Vitals] as number | undefined;
        const d = k === "temp" ? 1 : 0;
        return {
          ...e,
          v: { ...e.v, [k]: value },
          history: [...e.history, { at: NOW, by: ME, field: k, from: old === undefined ? "–" : fmtNum(old, d), to: fmtNum(value, d), reason }],
        };
      }),
    }));
    flash("Oprava uložena. Původní hodnota zůstává v historii.");
  }

  function invalidate(id: string, reason: string) {
    update((s) => ({ ...s, entries: s.entries.map((e) => (e.id === id ? { ...e, invalid: { by: ME, at: NOW, reason } } : e)) }));
    setModal(null);
    flash("Záznam byl zneplatněn.");
  }

  function setDose(id: string, patch: Partial<Dose>) {
    update((s) => ({ ...s, doses: s.doses.map((d) => (d.id === id ? { ...d, ...patch, by: ME, at: NOW } : d)) }));
    setModal(null);
  }

  // ---------- notifications (P.34, P.544, P.579) ----------
  const notifications = useMemo(() => {
    const list: { text: string; go(): void }[] = [];
    for (let s = slotStart(-DAY); s <= slotStart(NOW); s += 240) {
      const st = slotState(state, s).state;
      if (st === "missing") list.push({ text: `Chybí měření ${fmtDate(dayOf(s))} ${fmtTime(s + 120)}`, go: () => openMeasure(s + 120) });
      if (st === "due") list.push({ text: `Změřit fyziologické funkce (${fmtTime(s + 120)})`, go: () => openMeasure(NOW) });
    }
    state.doses
      .filter((d) => d.status === "planned" && d.t <= NOW + 30)
      .forEach((d) => list.push({ text: `Podat lék: Paracetamol ${fmtTime(d.t)}`, go: () => setModal({ k: "dose", id: d.id }) }));
    validEntries(state)
      .filter((e) => newsNeedsDoctor(news2(e.v)) && !state.doctorInformed.includes(e.id) && dayOf(e.t) === 0)
      .forEach((e) => list.push({ text: `NEWS2 ${news2(e.v)!.total} v ${fmtTime(e.t)}: lékař zatím neinformován`, go: () => setModal({ k: "news", entryId: e.id }) }));
    return list;
  }, [state, openMeasure]);

  // ---------- keyboard (P.56, scénář 1.30) ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (modal) setModal(null);
        else if (bellOpen) setBellOpen(false);
        else if (side.k !== "shift") setSide({ k: "shift" });
        return;
      }
      if (guide || modal) return;
      if (e.key === "F2") {
        e.preventDefault();
        openMeasure(NOW);
      } else if (e.key === "F3") {
        e.preventDefault();
        openBalance();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal, bellOpen, side.k, guide, openMeasure, openBalance]);

  // ---------- guide mode: a click explains instead of acting ----------
  const onCaptureClick = (e: React.MouseEvent) => {
    if (!guide) return;
    const target = e.target as HTMLElement;
    if (target.closest("[data-noexplain]")) return;
    e.preventDefault();
    e.stopPropagation();
    const g = target.closest<HTMLElement>("[data-guide]")?.dataset.guide;
    if (g && guideIndex(g) >= 0) setSelected(g);
  };

  // ---------- tasks ----------
  const done = TASKS.filter((t) => t.check(state)).map((t) => t.id);
  const current = TASKS.find((t) => !done.includes(t.id) && !skipped.includes(t.id));
  const doneKey = done.join(",");
  const [announce, setAnnounce] = useState("");
  const prevDone = useRef<string[]>([]);
  useEffect(() => {
    const fresh = done.find((d) => !prevDone.current.includes(d));
    if (fresh) setAnnounce(`Úkol „${TASKS.find((x) => x.id === fresh)!.title}“ je hotový.`);
    prevDone.current = done;
    setHint(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doneKey]);

  function reset() {
    setState(initialState());
    setSide({ k: "shift" });
    setModal(null);
    setSkipped([]);
    setHint(null);
    setAnnounce("");
    prevDone.current = [];
  }

  // ---------- derived header data ----------
  const last = latestEntry(state);
  const lastNews = last ? news2(last.v) : null;
  const outline = guide ? selected : hint;

  const modalEntries = modal?.k === "entry" ? slotState(state, modal.start).entries : [];
  const modalDose = modal?.k === "dose" ? state.doses.find((d) => d.id === modal.id) : undefined;
  const newsEntry = modal?.k === "news" ? state.entries.find((e) => e.id === modal.entryId) : undefined;

  return (
    <div className="flex h-dvh min-h-[640px] flex-col bg-canvas text-ink">
      {/* Prototype chrome (our app, design tokens) */}
      <header className="flex flex-wrap items-center gap-3 border-b border-line bg-surface px-4 py-1.5">
        <p className="mr-auto text-base">
          <span className="font-semibold">Prototyp: Teplotka</span>
          <span className="text-ink-muted"> · ošetřovatelská dokumentace podle zadávací dokumentace nového NIS · smyšlený pacient</span>
        </p>
        <div role="tablist" aria-label="Režim" className="flex rounded-2xl border border-line-strong bg-canvas p-1">
          {(
            [
              ["tasks", "Úkoly"],
              ["guide", "Co znamená co"],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => {
                setMode(m);
                setHint(null);
              }}
              className={`min-h-11 rounded-xl px-4 text-base font-semibold ${mode === m ? "bg-accent text-white" : "text-ink hover:bg-accent-soft"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <button type="button" onClick={reset} className="min-h-11 rounded-xl px-4 text-base font-semibold text-accent hover:bg-accent-soft">
          Začít znovu
        </button>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* ================= Mock NIS ================= */}
        <div
          ref={root}
          onClickCapture={onCaptureClick}
          data-explain={guide ? "" : undefined}
          className="relative m-2 mr-0 flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-400 bg-white text-[15px] text-slate-900 shadow-sm"
        >
          {guide && (
            <div data-noexplain className="flex items-center gap-3 bg-amber-100 px-3 py-1.5 text-sm text-amber-950">
              <span aria-hidden>ⓘ</span>
              <span className="flex-1">Režim vysvětlování: klepněte na cokoli v NIS a vpravo uvidíte, k čemu to slouží. Nic se tím nezmění.</span>
              <button type="button" onClick={() => setMode("tasks")} className="min-h-9 rounded-md border border-amber-800 bg-white px-3 font-semibold">
                Zpět k práci
              </button>
            </div>
          )}

          {/* Title bar */}
          <div className="flex items-center gap-3 bg-sky-900 px-3 py-1.5 text-white">
            <span className="rounded bg-white px-2 text-sm font-black text-sky-900">NIS</span>
            <span className="text-sm font-semibold">Ošetřovatelská dokumentace · Teplotka</span>
            <span className="text-sm opacity-90">{PATIENT.ward}</span>
            <div className="relative ml-auto">
              <button
                type="button"
                data-guide="bell"
                aria-expanded={bellOpen}
                aria-label={`Upozornění: ${notifications.length}`}
                onClick={() => setBellOpen((o) => !o)}
                className="flex min-h-10 items-center gap-1 rounded-md px-2 hover:bg-white/15"
              >
                <span aria-hidden>🔔</span>
                {notifications.length > 0 && <span className="rounded-full bg-amber-400 px-1.5 text-sm font-bold text-black">{notifications.length}</span>}
              </button>
              {bellOpen && (
                <div className="absolute top-full right-0 z-40 mt-1 w-80 rounded-md border border-slate-300 bg-white p-2 text-slate-900 shadow-xl">
                  <p className="px-1 pb-1 text-sm font-bold">Upozornění</p>
                  {notifications.length === 0 ? (
                    <p className="p-2 text-sm">Vše je vyřízeno.</p>
                  ) : (
                    <ul>
                      {notifications.map((n) => (
                        <li key={n.text}>
                          <button type="button" onClick={n.go} className="flex min-h-10 w-full items-center gap-2 rounded px-2 text-left text-sm hover:bg-slate-100">
                            <span aria-hidden>!</span> {n.text}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
            <span data-guide="user" className="text-sm">
              👤 {ME} · sestra
            </span>
            <span className="text-sm tabular-nums opacity-90">
              {weekday(0)} {fmtDate(0)} 2026 {fmtTime(NOW)}
            </span>
          </div>

          {/* Patient banner (P.44) */}
          <div className="border-b border-slate-300 bg-sky-50 px-3 py-1.5">
            <div className="flex items-center gap-4">
              <div data-guide="patient" className="min-w-0">
                <p className="text-lg leading-tight font-bold">
                  {PATIENT.surname} {PATIENT.name}
                  <span className="ml-2 text-base font-normal">
                    {PATIENT.age} let, {PATIENT.sex}
                  </span>
                </p>
                <p className="text-sm text-slate-700">
                  nar. {PATIENT.born} · ID {PATIENT.id} · {PATIENT.room} · Dg {PATIENT.diagnosis}
                </p>
              </div>
              <div data-guide="news" className="ml-auto flex shrink-0 items-center gap-2 rounded-md border border-slate-300 bg-white px-2 py-1 text-sm">
                <span className="font-semibold">NEWS2</span>
                <NewsChip total={lastNews?.total} level={lastNews?.level} large />
                <span className="leading-tight">
                  {lastNews ? NEWS_LABEL[lastNews.level] : "nelze spočítat"}
                  {last && <span className="block text-xs text-slate-600">z měření {fmtTime(last.t)}</span>}
                </span>
              </div>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <div data-guide="alerts" className="flex flex-wrap gap-1.5">
                <span className="rounded bg-red-700 px-2 py-0.5 text-sm font-bold text-white">⚠ ALERGIE: {PATIENT.allergy}</span>
                <span className="rounded border border-amber-700 bg-amber-100 px-2 py-0.5 text-sm font-bold text-amber-950">CAVE: {PATIENT.cave}</span>
                <span className="rounded border border-amber-700 bg-amber-100 px-2 py-0.5 text-sm font-semibold text-amber-950">Riziko pádu: {PATIENT.fallRisk}</span>
                <span className="rounded border border-slate-400 bg-white px-2 py-0.5 text-sm">Krevní sk. {PATIENT.bloodGroup} ✓ ověřeno</span>
              </div>
              <button
                type="button"
                data-guide="bio"
                onClick={() => setModal({ k: "bio" })}
                className="ml-auto min-h-9 rounded-md border border-slate-400 bg-white px-2 text-left text-sm hover:bg-slate-100"
              >
                Výška {state.bio.height} cm · Hmotnost <strong>{fmtNum(state.bio.weight, state.bio.weight % 1 ? 1 : 0)} kg</strong> ({fmtDate(dayOf(state.bio.weightAt))}) · BMI{" "}
                {fmtNum(bmi(state.bio.height, state.bio.weight), 1)} <span aria-hidden>✎</span>
              </button>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-300 bg-slate-50 px-3 py-1.5">
            <button type="button" data-guide="new" className={NIS_PRIMARY} onClick={() => openMeasure(NOW)}>
              ＋ Nové měření <kbd className="rounded bg-white/20 px-1 text-xs font-normal">F2</kbd>
            </button>
            <button type="button" data-guide="balance" className={NIS_SECONDARY} onClick={openBalance}>
              💧 Bilance tekutin <kbd className="rounded bg-slate-200 px-1 text-xs font-normal">F3</kbd>
            </button>
            <button type="button" data-guide="print" className={NIS_SECONDARY} onClick={() => setModal({ k: "print" })}>
              🖨 Tisk
            </button>
            <div className="ml-auto flex items-center gap-2">
              <div data-guide="days" role="radiogroup" aria-label="Zobrazit dní" className="flex rounded-md border border-slate-500 bg-white">
                {[1, 2, 3].map((d) => (
                  <button
                    key={d}
                    type="button"
                    role="radio"
                    aria-checked={days === d}
                    onClick={() => setDays(d)}
                    className={`min-h-10 px-3 text-sm ${days === d ? "bg-sky-800 font-bold text-white" : "hover:bg-slate-100"}`}
                  >
                    {d === 1 ? "1 den" : `${d} dny`}
                  </button>
                ))}
              </div>
              <label data-guide="graph-toggle" className="flex min-h-10 items-center gap-2 rounded-md border border-slate-500 bg-white px-3 text-sm">
                <input type="checkbox" className="size-5" checked={showGraph} onChange={(e) => setShowGraph(e.target.checked)} />
                Graf
              </label>
            </div>
          </div>

          {/* Chart + side panel */}
          <div className="flex min-h-0 flex-1">
            <ChartGrid
              state={state}
              days={days}
              showGraph={showGraph}
              onSlot={(start, entries) => (entries.length ? setModal({ k: "entry", start }) : openMeasure(start + 120))}
              onDose={(d) => setModal({ k: "dose", id: d.id })}
              onFluids={openBalance}
            />
            <div className="relative flex w-[300px] shrink-0 flex-col border-l border-slate-300 bg-white">
              {side.k === "measure" ? (
                <MeasurementForm key={side.key} state={state} initialT={side.t} onSave={saveEntry} onCancel={() => setSide({ k: "shift" })} />
              ) : side.k === "balance" ? (
                <BalancePanel
                  state={state}
                  onClose={() => setSide({ k: "shift" })}
                  onAdd={(dir, kind, ml, t) => {
                    update((s) => ({ ...s, seq: s.seq + 1, fluids: [...s.fluids, { id: `f${s.seq}`, t, dir, kind, ml, by: ME }] }));
                    flash(`Zapsáno: ${kind} ${ml} ml.`);
                  }}
                  onCloseDay={() => {
                    update((s) => ({ ...s, closedDays: { ...s.closedDays, 0: { by: ME, at: NOW } } }));
                    flash("Dnešní bilance je uzavřená.");
                  }}
                />
              ) : (
                <ShiftPanel state={state} onMeasure={openMeasure} onBalance={openBalance} onDose={(d) => setModal({ k: "dose", id: d.id })} onBio={() => setModal({ k: "bio" })} />
              )}
            </div>
          </div>

          {/* Status bar */}
          <div className="flex items-center gap-4 border-t border-slate-300 bg-slate-100 px-3 py-1.5 text-sm">
            <span data-guide="autosave" aria-live="polite">
              {saving ? "Ukládám…" : `✓ Uloženo automaticky ${fmtTime(NOW)}:${String(Math.min(59, 4 + saveTick * 3)).padStart(2, "0")}`}
            </span>
            <span data-guide="keys" className="text-slate-700">
              <kbd>F2</kbd> nové měření · <kbd>F3</kbd> bilance · <kbd>Esc</kbd> zavřít
            </span>
            <span className="ml-auto text-slate-600">Prototyp · smyšlená data</span>
          </div>

          {/* Toast */}
          {toast && (
            <div role="status" className="absolute bottom-12 left-1/2 z-40 -translate-x-1/2 rounded-md bg-slate-900 px-4 py-2 text-base text-white shadow-lg">
              ✓ {toast}
            </div>
          )}

          {/* Dialogs */}
          {modal?.k === "entry" && modalEntries.length > 0 && (
            <EntryDialog key={modal.start} entries={modalEntries} onClose={() => setModal(null)} onCorrect={correct} onInvalidate={invalidate} />
          )}
          {modalDose && (
            <DoseDialog
              key={modalDose.id}
              dose={modalDose}
              onClose={() => setModal(null)}
              onGive={() => {
                setDose(modalDose.id, { status: "given" });
                flash("Podání léku zapsáno.");
              }}
              onNotGive={(reason) => {
                setDose(modalDose.id, { status: "notGiven", reason });
                flash(`Zapsáno: lék nepodán. ${DOCTOR} dostal upozornění.`);
              }}
            />
          )}
          {modal?.k === "bio" && (
            <BioDialog
              state={state}
              onClose={() => setModal(null)}
              onSave={(kg, source) => {
                update((s) => ({ ...s, bio: { ...s.bio, weight: kg, weightAt: NOW, weightSource: source, weightBy: ME } }));
                setModal(null);
                flash(`Hmotnost ${fmtNum(kg, kg % 1 ? 1 : 0)} kg uložena.`);
              }}
            />
          )}
          {newsEntry && news2(newsEntry.v) && (
            <NewsAlert
              news={news2(newsEntry.v)!}
              onInform={() => {
                update((s) => ({ ...s, doctorInformed: [...s.doctorInformed, newsEntry.id] }));
                setModal(null);
                flash(`${DOCTOR} dostal zprávu o zhoršení stavu.`);
              }}
              onLater={() => setModal(null)}
            />
          )}
          {modal?.k === "print" && <PrintPreview state={state} onClose={() => setModal(null)} />}

          <GuideOverlay rootRef={root} badges={guide} outline={outline} />
        </div>

        {/* ================= Teaching / assessment column ================= */}
        <aside className="w-[340px] shrink-0 overflow-auto p-4" aria-label={guide ? "Vysvětlivky" : "Úkoly"}>
          <p className="sr-only" aria-live="polite">
            {announce}
          </p>
          {guide ? (
            <GuidePanel
              selected={selected}
              onSelect={(id) => {
                setSelected(id);
                const el = root.current && findGuideElement(root.current, id);
                if (!el) root.current?.querySelector<HTMLElement>(`[data-guide="${id}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
              }}
            />
          ) : (
            <TasksPanel
              done={done}
              skipped={skipped}
              currentId={current?.id}
              hintActive={!!hint}
              onHint={() => setHint(hint ? null : (current?.hint ?? null))}
              onSkip={() => current && (setSkipped((s) => [...s, current.id]), setHint(null))}
              onRetry={(id) => setSkipped((s) => s.filter((x) => x !== id))}
              onGuide={(id) => {
                setMode("guide");
                setSelected(id);
              }}
            />
          )}
        </aside>
      </div>
    </div>
  );
}

// ---------- right column: tasks ----------

function TasksPanel({
  done,
  skipped,
  currentId,
  hintActive,
  onHint,
  onSkip,
  onRetry,
  onGuide,
}: {
  done: string[];
  skipped: string[];
  currentId?: string;
  hintActive: boolean;
  onHint(): void;
  onSkip(): void;
  onRetry(id: string): void;
  onGuide(id: string): void;
}) {
  const current = TASKS.find((t) => t.id === currentId);
  const finished = done.length;
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Úkoly</h1>
      <p className="mt-1 text-base text-ink-muted">Vyzkoušejte si práci s teplotkou. Nic se nikam neukládá. {TASK_TIME_NOTE}</p>

      <div className="mt-4">
        <p className="text-sm text-ink-muted">
          Hotovo {finished} ze {TASKS.length}
        </p>
        <div role="progressbar" aria-valuemin={0} aria-valuemax={TASKS.length} aria-valuenow={finished} className="mt-1 h-2 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${(finished / TASKS.length) * 100}%` }} />
        </div>
      </div>

      {current ? (
        <div className="mt-4 rounded-3xl border border-line bg-surface p-5">
          <p className="text-sm text-ink-muted">
            Úkol {TASKS.indexOf(current) + 1} ze {TASKS.length}
          </p>
          <h2 className="mt-1 text-xl font-semibold">{current.title}</h2>
          <p className="mt-2 text-base">{current.text}</p>
          <div className="mt-4 flex flex-col gap-2">
            <button type="button" onClick={onHint} aria-pressed={hintActive} className="min-h-12 rounded-2xl border border-line-strong bg-surface px-4 text-base font-semibold hover:bg-canvas">
              {hintActive ? "Skrýt nápovědu" : "Ukázat, kde začít"}
            </button>
            <button type="button" onClick={onSkip} className="min-h-12 rounded-2xl px-4 text-base font-semibold text-accent hover:bg-accent-soft">
              Přeskočit úkol
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-3xl border border-line bg-surface p-5">
          <h2 className="text-xl font-semibold">Prošli jste všechny úkoly</h2>
          <p className="mt-2 text-base">
            {skipped.filter((s) => !done.includes(s)).length === 0
              ? "Všechno jste zvládli. Teplotku můžete dál volně zkoušet."
              : "Přeskočené úkoly si můžete zkusit znovu nebo se podívat, co znamenají tlačítka."}
          </p>
        </div>
      )}

      <ol className="mt-4 space-y-1">
        {TASKS.map((t, i) => {
          const isDone = done.includes(t.id);
          const isSkipped = !isDone && skipped.includes(t.id);
          const isCurrent = t.id === currentId;
          return (
            <li key={t.id} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-base ${isCurrent ? "bg-accent-soft font-semibold" : ""}`}>
              <span aria-hidden className={`w-5 text-center ${isDone ? "text-ok" : "text-ink-muted"}`}>
                {isDone ? "✓" : isCurrent ? "→" : i + 1}
              </span>
              <span className="flex-1">
                {t.title}
                <span className="sr-only">{isDone ? " – hotovo" : isSkipped ? " – přeskočeno" : isCurrent ? " – právě teď" : ""}</span>
              </span>
              {isDone && <span className="text-sm text-ok">hotovo</span>}
              {isSkipped && (
                <span className="flex gap-1">
                  <button type="button" onClick={() => onRetry(t.id)} className="min-h-9 rounded-lg px-2 text-sm text-accent hover:bg-accent-soft">
                    Zkusit
                  </button>
                  <button type="button" onClick={() => onGuide(t.hint)} className="min-h-9 rounded-lg px-2 text-sm text-accent hover:bg-accent-soft">
                    Vysvětlit
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// ---------- right column: guide ----------

const LEGEND: [string, string][] = [
  ["↑ ↓", "Hodnota nad / pod normou (navíc tučně)"],
  ["‼", "Neobvyklá hodnota – zkontrolujte, zda nejde o překlep"],
  ["✎", "Hodnota byla opravena, původní je v historii"],
  ["M", "Hodnoty načtené z monitoru"],
  ["2×", "Ve sloupci je víc měření, zobrazeno poslední"],
  ["chybí", "Naordinované měření nebylo zapsáno"],
  ["změřit", "Měření je na řadě právě teď"],
  ["plán", "Měření teprve přijde"],
  ["✓ 06", "Lék podán v 6 hodin"],
  ["⏰ 14", "Lék čeká na podání"],
  ["○ 22", "Lék naplánovaný"],
  ["✗ 14", "Lék nepodán (je uveden důvod)"],
];

function GuidePanel({ selected, onSelect }: { selected: string; onSelect(id: string): void }) {
  const g = GUIDE.find((x) => x.id === selected) ?? GUIDE[0];
  const n = GUIDE.indexOf(g) + 1;
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Co znamená co</h1>
      <p className="mt-1 text-base text-ink-muted">Klepněte na cokoli v NIS nebo na položku v seznamu.</p>

      <div className="mt-4 rounded-3xl border border-line bg-surface p-5" aria-live="polite">
        <p className="flex items-center gap-2 text-sm text-ink-muted">
          <span className="flex size-6 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-black">{n}</span>
          {n}. z {GUIDE.length}
        </p>
        <h2 className="mt-2 text-xl font-semibold">{g.title}</h2>
        <p className="mt-2 text-base">{g.text}</p>
        <p className="mt-3 text-sm text-ink-muted">Podle zadávací dokumentace NIS: {g.req}</p>
      </div>

      <details className="mt-4 rounded-2xl border border-line bg-surface p-4" open>
        <summary className="min-h-8 cursor-pointer text-base font-semibold">Značky v teplotce</summary>
        <dl className="mt-2 space-y-1 text-sm">
          {LEGEND.map(([k, v]) => (
            <div key={k} className="flex gap-3">
              <dt className="w-14 shrink-0 font-bold tabular-nums">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </details>

      <h2 className="mt-4 text-base font-semibold">Všechny části obrazovky</h2>
      <ol className="mt-1 space-y-0.5">
        {GUIDE.map((x, i) => (
          <li key={x.id}>
            <button
              type="button"
              onClick={() => onSelect(x.id)}
              aria-current={x.id === selected}
              className={`flex min-h-10 w-full items-center gap-2 rounded-xl px-2 text-left text-base ${x.id === selected ? "bg-accent-soft font-semibold" : "hover:bg-accent-soft"}`}
            >
              <span className="w-6 text-right text-sm text-ink-muted tabular-nums">{i + 1}.</span>
              {x.title}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ---------- print preview (P.118) ----------

function PrintPreview({ state, onClose }: { state: ChartState; onClose(): void }) {
  const today = validEntries(state)
    .filter((e) => dayOf(e.t) === 0)
    .sort((a, b) => a.t - b.t);
  return (
    <Modal title="Náhled tisku" onClose={onClose} wide>
      <div className="mx-auto max-w-xl border border-slate-300 bg-white p-6 shadow-inner">
        <p className="text-xs text-slate-600">FN Brno · {PATIENT.ward}</p>
        <h3 className="text-lg font-bold">Teplotka – {fmtDate(0)} 2026</h3>
        <p className="text-sm">
          {PATIENT.surname} {PATIENT.name}, nar. {PATIENT.born}, ID {PATIENT.id}
        </p>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b border-slate-400 text-left">
              <th>Čas</th>
              <th>TK</th>
              <th>P</th>
              <th>D</th>
              <th>SpO₂</th>
              <th>TT</th>
              <th>NEWS2</th>
              <th>Zapsal(a)</th>
            </tr>
          </thead>
          <tbody>
            {today.map((e) => (
              <tr key={e.id} className="border-b border-slate-200 tabular-nums">
                <td>{fmtTime(e.t)}</td>
                <td>
                  {e.v.sys}/{e.v.dia}
                </td>
                <td>{e.v.pulse}</td>
                <td>{e.v.rr}</td>
                <td>{e.v.spo2}</td>
                <td>{e.v.temp !== undefined ? fmtNum(e.v.temp, 1) : ""}</td>
                <td>{news2(e.v)?.total ?? ""}</td>
                <td>{e.by}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex gap-2">
        <button type="button" className={NIS_PRIMARY} onClick={onClose}>
          Tisknout
        </button>
        <button type="button" className={NIS_SECONDARY} onClick={onClose}>
          Zavřít
        </button>
        <p className="self-center text-sm text-slate-600">V prototypu se netiskne.</p>
      </div>
    </Modal>
  );
}
