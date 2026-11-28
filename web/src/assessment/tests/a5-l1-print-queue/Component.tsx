"use client";
import { useEffect, useRef, useState } from "react";
import { Dialog, Highlight, MenuBar, NisWindow, PcButton, Screen, SuccessFlash, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, nextStep, score, STATUS_CS, step, type Action, type State } from "./score";
import { getVariant } from "./variants";

export default function Component({ variant, role, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = getVariant(variant, role);
  const [state, setState] = useState<State>(() => initialState(v));
  const [flash, setFlash] = useState("");
  const act = (a: Action) => !disabled && setState((s) => step(s, a, v));

  useEffect(() => {
    report(score(state));
  }, [state, report]);

  const completeRef = useRef(complete);
  useEffect(() => {
    completeRef.current = complete;
  });
  useEffect(() => {
    if (!state.printed) return;
    const t = window.setTimeout(() => completeRef.current(), 700);
    return () => window.clearTimeout(t);
  }, [state.printed]);

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(""), 1200);
    return () => window.clearTimeout(t);
  }, [flash]);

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

  const next = helpActive ? nextStep(state) : null;
  const waiting = state.jobs.some((j) => j.mine && j.status === "waiting");
  const queueBadge = state.jobs.filter((j) => j.status === "waiting" || j.status === "error").length;

  const menu = (
    <MenuBar
      menus={[
        { id: "file", label: "Soubor", items: [{ id: "save", label: "Uložit" }, { id: "pdf", label: "Exportovat do PDF…" }, { id: "print", label: "Tisk…   Ctrl+P" }] },
        { id: "edit", label: "Úpravy", items: [{ id: "copy", label: "Kopírovat" }, { id: "find", label: "Najít…" }] },
        { id: "view", label: "Zobrazit", items: [{ id: "zoomIn", label: "Přiblížit" }, { id: "zoomOut", label: "Oddálit" }] },
      ]}
      onSelect={(_m, item) => {
        if (disabled) return;
        if (item === "print") act({ type: "openPrint" });
        else if (item === "pdf") {
          act({ type: "exportPdf" });
          setFlash("Uloženo jako PDF");
        } else if (item === "save") setFlash("Uloženo");
      }}
    />
  );

  const doc = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <Highlight active={next === "print"} label="Tisk">
          <PcButton data-help-id="print" disabled={disabled} onClick={() => act({ type: "openPrint" })}>
            Tisk
          </PcButton>
        </Highlight>
        <PcButton disabled={disabled} onClick={() => !disabled && setFlash("Uloženo")}>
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
      <span className="inline-flex h-9 items-center rounded-lg border border-slate-300/80 bg-white/90 px-3 text-sm font-medium">{v.skin === "clinical" ? "NIS" : v.app.split(" – ")[0]}</span>
      {state.prints > 0 && (
        <Highlight active={next === "queue"} label="Fronta" className="flex h-full items-center">
          <button
            type="button"
            data-help-id="queue-tray"
            disabled={disabled}
            onClick={() => act({ type: "openQueue" })}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300/80 bg-white/90 px-3 text-sm font-medium hover:bg-white"
          >
            Fronta tisku
            {queueBadge > 0 && <span className="rounded-full bg-amber-600 px-1.5 text-xs font-bold text-white">{queueBadge}</span>}
          </button>
        </Highlight>
      )}
    </>
  );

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

      {waiting && !state.queueOpen && (
        <div role="status" className="os-pop-in absolute right-4 bottom-3 z-30 w-[360px] rounded-xl border border-slate-900/12 bg-white p-3.5 shadow-xl">
          <p className="font-semibold text-slate-900">Dokument čeká ve frontě tisku</p>
          <p className="mt-0.5 text-sm text-slate-700">Tiskárna {v.printer} hlásí problém s předchozí úlohou.</p>
          <div className="mt-2 flex justify-end">
            <Highlight active={next === "queue"} label="Fronta">
              <PcButton primary data-help-id="queue" disabled={disabled} onClick={() => act({ type: "openQueue" })}>
                Zobrazit frontu
              </PcButton>
            </Highlight>
          </div>
        </div>
      )}

      {state.queueOpen && (
        <Window title={`Fronta tisku – ${v.printer}`} x={150} y={60} width={660} height={340} onClose={() => act({ type: "closeQueue" })}>
          <div className="flex h-full flex-col">
            <div className="flex gap-2 border-b border-slate-200 bg-slate-50 p-2">
              <Highlight active={next === "cancel"} label="Zrušit">
                <PcButton data-help-id="cancel" disabled={disabled || !state.selected} onClick={() => act({ type: "cancel" })}>
                  Zrušit úlohu
                </PcButton>
              </Highlight>
              <PcButton disabled={disabled || !state.selected} onClick={() => act({ type: "restart" })}>
                Restartovat
              </PcButton>
              <PcButton disabled={disabled} onClick={() => act({ type: "cancelAll" })}>
                Zrušit všechny dokumenty
              </PcButton>
            </div>
            <div className="grid grid-cols-[1fr_190px_110px_70px] border-b border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-600">
              <span>Dokument</span>
              <span>Stav</span>
              <span>Vlastník</span>
              <span>Stran</span>
            </div>
            <div className="flex-1 overflow-auto" role="listbox" aria-label="Úlohy ve frontě">
              {state.jobs.map((j) => {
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
                    className={`grid min-h-11 w-full grid-cols-[1fr_190px_110px_70px] items-center px-3 text-left text-[15px] ${
                      sel ? "bg-sky-100 ring-2 ring-sky-600 ring-inset" : "hover:bg-slate-50"
                    } ${j.status === "cancelled" ? "text-slate-400" : ""}`}
                  >
                    <span className="truncate">{j.name}</span>
                    <span className={j.status === "error" ? "font-semibold text-red-800" : ""}>
                      {j.status === "error" ? "⚠ " : ""}
                      {STATUS_CS[j.status]}
                    </span>
                    <span>{j.owner}</span>
                    <span>{j.pages}</span>
                  </button>
                );
                return j.id === "stuck" ? (
                  <Highlight key={j.id} active={next === "stuck"} label="Tato úloha" className="block">
                    {row}
                  </Highlight>
                ) : (
                  row
                );
              })}
            </div>
          </div>
        </Window>
      )}

      <Dialog
        open={state.dialogOpen}
        title="Tisk"
        width={480}
        onClose={() => act({ type: "closePrint" })}
        footer={
          <>
            <PcButton disabled={disabled} onClick={() => act({ type: "closePrint" })}>
              Zrušit
            </PcButton>
            <Highlight active={next === "printButton"} label="Tisknout">
              <PcButton primary data-help-id="print-go" disabled={disabled} onClick={() => act({ type: "print" })}>
                Tisknout
              </PcButton>
            </Highlight>
          </>
        }
      >
        <dl className="grid grid-cols-[110px_1fr] gap-y-2 text-base">
          <dt className="font-medium">Tiskárna:</dt>
          <dd>
            {v.printer} <span className="text-sm text-slate-600">– připravena</span>
          </dd>
          <dt className="font-medium">Stránky:</dt>
          <dd>Vše ({v.pages})</dd>
          <dt className="font-medium">Kopie:</dt>
          <dd>1</dd>
        </dl>
      </Dialog>
      <SuccessFlash show={state.printed || flash !== ""} text={state.printed ? "Vytištěno" : flash} />
    </Screen>
  );
}
