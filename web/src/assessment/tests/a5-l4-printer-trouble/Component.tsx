"use client";
import { useEffect, useState } from "react";
import { Dialog, MenuBar, NisWindow, PcButton, Screen, Select, SuccessFlash, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useAutoComplete } from "../_shared";
import { initialState, PRINTER_STATUS_CS, printerLine, score, STATUS_CS, step, waitingCount, wrongActionOf, type Action, type PrinterId, type State } from "./score";
import { getVariant } from "./variants";

export default function Component({ variant, role, report, complete, fail, disabled }: TestComponentProps) {
  const v = getVariant(variant, role);
  const [state, setState] = useState<State>(() => initialState(v));
  // Marked wrong buttons (score.ts WRONG_ACTIONS) end the test at once; everything else moves the printers on.
  const act = (a: Action) => {
    if (disabled) return;
    const wrong = wrongActionOf(state, a);
    if (wrong) fail(wrong);
    else setState((s) => step(s, a, v));
  };

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  useAutoComplete(state.printed, [], complete, 700);

  // Ctrl+P opens the print dialog, as in every office program.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        if (!disabled) setState((s) => step(s, { type: "openPrint" }, v));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [disabled, v]);

  const name: Record<PrinterId, string> = {
    ward: v.printer,
    other: v.otherPrinter,
  };
  const badge = waitingCount(state, "ward") + waitingCount(state, "other");
  const p = state.panelPrinter;
  const jobs = state.jobs.filter((j) => j.printer === p);
  const selectedJob = jobs.find((j) => j.id === state.selected);
  const canAct = !!selectedJob && selectedJob.status !== "done" && selectedJob.status !== "cancelled";

  const menu = (
    <MenuBar
      menus={[
        {
          id: "file",
          label: "Soubor",
          items: [
            { id: "save", label: "Uložit" },
            { id: "print", label: "Tisk…   Ctrl+P" },
          ],
        },
        {
          id: "edit",
          label: "Úpravy",
          items: [
            { id: "copy", label: "Kopírovat" },
            { id: "find", label: "Najít…" },
          ],
        },
        {
          id: "view",
          label: "Zobrazit",
          items: [
            { id: "zoomIn", label: "Přiblížit" },
            { id: "zoomOut", label: "Oddálit" },
          ],
        },
      ]}
      onSelect={(_m, item) => {
        if (disabled) return;
        if (item === "print") act({ type: "openPrint" });
        else if (item === "save") fail("save");
        else if (item === "copy") fail("copy");
        // Najít, Přiblížit, Oddálit: only looking around, neutral.
      }}
    />
  );

  const doc = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <PcButton data-help-id="print" disabled={disabled} onClick={() => act({ type: "openPrint" })}>
          Tisk
        </PcButton>
        <PcButton disabled={disabled} onClick={() => !disabled && fail("save")}>
          Uložit
        </PcButton>
      </div>
      <div className="mx-auto mt-3 w-[560px] flex-1 rounded border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-xl font-semibold">{v.docTitle}</h3>
        {v.docLines.map((l) => (
          <p key={l} className="mt-2 text-slate-700">
            {l}
          </p>
        ))}
      </div>
    </div>
  );

  const taskbarItems = (
    <>
      <span className="inline-flex h-9 items-center rounded-sm border-b-2 border-b-accent bg-surface/90 px-3 text-sm font-medium text-ink shadow-2xs">
        {v.skin === "clinical" ? "NIS" : v.app.split(" – ")[0]}
      </span>
      <button
        type="button"
        data-help-id="printers"
        disabled={disabled}
        aria-pressed={state.panelOpen}
        onClick={() => act({ type: state.panelOpen ? "closePanel" : "openPanel" })}
        className={`inline-flex h-9 items-center gap-1.5 rounded-sm border-b-2 px-3 text-sm font-medium transition-colors ${
          state.panelOpen
            ? "border-b-accent bg-surface/90 text-ink shadow-2xs"
            : "border-b-line-strong bg-surface/65 text-ink-muted hover:bg-surface"
        }`}
      >
        Tiskárny
        {badge > 0 && (
          <span className="rounded-full bg-slate-700 px-1.5 text-xs font-bold text-white">
            {badge}
            <span className="sr-only"> dokumentů ve frontách</span>
          </span>
        )}
      </button>
    </>
  );

  const printerButton = (id: PrinterId) => {
    const on = p === id;
    const st = state.printers[id];
    const line = printerLine(state, id);
    const warn = st !== "ready" || line !== PRINTER_STATUS_CS.ready;
    const btn = (
      <button
        type="button"
        aria-pressed={on}
        data-help-id={"printer-" + id}
        disabled={disabled}
        onClick={() => act({ type: "showPrinter", printer: id })}
        className={`flex min-h-16 w-full flex-col justify-center rounded-lg border-2 px-3 py-1.5 text-left ${on ? "border-sky-600 bg-sky-50" : "border-transparent hover:bg-slate-50"}`}
      >
        <span className="text-[15px] font-semibold text-slate-900">{name[id]}</span>
        <span className={`text-sm ${warn ? "font-semibold text-red-800" : "text-slate-600"}`}>
          {warn ? "⚠ " : ""}
          {line}
        </span>
        <span className="text-xs text-slate-500">Ve frontě: {waitingCount(state, id)}</span>
      </button>
    );
    return <div key={id}>{btn}</div>;
  };

  return (
    <Screen taskbarItems={taskbarItems}>
      {v.skin === "clinical" ? (
        <NisWindow title={v.app} menu={menu}>
          {doc}
        </NisWindow>
      ) : (
        <Window title={v.app} menu={menu}>
          <div className="h-full overflow-auto bg-slate-100 p-3.5">{doc}</div>
        </Window>
      )}

      {state.panelOpen && (
        <Window title="Tiskárny a fronty tisku" x={60} y={150} width={840} height={396} onClose={() => act({ type: "closePanel" })}>
          <div className="flex h-full">
            <div className="w-[230px] shrink-0 space-y-1 border-r border-slate-200 bg-slate-50 p-2">
              <p className="px-1 pb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">Tiskárny</p>
              {printerButton("ward")}
              {printerButton("other")}
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="border-b border-slate-200 px-3 pt-2 pb-1.5">
                <p className="font-semibold text-slate-900">{name[p]}</p>
                <p className="text-sm text-slate-600">Stav: {printerLine(state, p)}</p>
              </div>
              <div className="flex flex-wrap gap-2 border-b border-slate-200 bg-slate-50 p-2">
                <PcButton data-help-id="resume" disabled={disabled || state.printers[p] === "offline"} onClick={() => act({ type: "togglePause" })}>
                  {state.printers[p] === "paused" ? "Pokračovat v tisku" : "Pozastavit tisk"}
                </PcButton>
                <PcButton data-help-id="cancel" disabled={disabled || !canAct} onClick={() => act({ type: "cancel" })}>
                  Zrušit úlohu
                </PcButton>
                <PcButton disabled={disabled || !canAct} onClick={() => act({ type: "restart" })}>
                  Restartovat
                </PcButton>
                <PcButton disabled={disabled} onClick={() => act({ type: "cancelAll" })}>
                  Zrušit všechny
                </PcButton>
              </div>
              <div className="grid grid-cols-[1fr_200px_96px_52px] border-b border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-600">
                <span>Dokument</span>
                <span>Stav</span>
                <span>Vlastník</span>
                <span>Stran</span>
              </div>
              <div className="flex-1 overflow-auto" role="listbox" aria-label={`Úlohy ve frontě – ${name[p]}`}>
                {jobs.length === 0 && <p className="p-3 text-slate-600">Ve frontě nejsou žádné dokumenty.</p>}
                {jobs.map((j) => {
                  const sel = state.selected === j.id;
                  const row = (
                    <button
                      key={j.id}
                      type="button"
                      role="option"
                      aria-selected={sel}
                      data-help-id={"job-" + j.id}
                      disabled={disabled}
                      onClick={() => act({ type: "select", id: j.id })}
                      className={`grid min-h-11 w-full grid-cols-[1fr_200px_96px_52px] items-center px-3 text-left text-[15px] ${
                        sel ? "bg-sky-100 ring-2 ring-sky-600 ring-inset" : "hover:bg-slate-50"
                      } ${j.status === "cancelled" ? "text-slate-400" : ""}`}
                    >
                      <span className="truncate pr-2">{j.name}</span>
                      <span className={j.status === "error" ? "font-semibold text-red-800" : ""}>
                        {j.status === "error" ? "⚠ " : ""}
                        {STATUS_CS[j.status]}
                      </span>
                      <span>{j.owner}</span>
                      <span>{j.pages}</span>
                    </button>
                  );
                  return row;
                })}
              </div>
            </div>
          </div>
        </Window>
      )}

      <Dialog
        open={state.dialogOpen}
        title="Tisk"
        width={500}
        onClose={() => act({ type: "closePrint" })}
        footer={
          <>
            <PcButton disabled={disabled} onClick={() => act({ type: "closePrint" })}>
              Zrušit
            </PcButton>
            <PcButton primary data-help-id="print-go" disabled={disabled} onClick={() => act({ type: "print" })}>
              Tisknout
            </PcButton>
          </>
        }
      >
        <Select
          label="Tiskárna"
          data-help-id="printer-select"
          value={state.dialogPrinter}
          disabled={disabled}
          onChange={(x) => act({ type: "choosePrinter", printer: x as PrinterId })}
          options={(["ward", "other"] as PrinterId[]).map((id) => ({
            value: id,
            label: `${name[id]} – ${printerLine(state, id)}`,
          }))}
        />
        <dl className="mt-2 grid grid-cols-[110px_1fr] gap-y-2 text-base">
          <dt className="font-medium">Stránky:</dt>
          <dd>Vše ({v.pages})</dd>
          <dt className="font-medium">Kopie:</dt>
          <dd>1</dd>
        </dl>
      </Dialog>
      <SuccessFlash show={state.printed} text="Vytištěno" />
    </Screen>
  );
}
