"use client";
// Phone: the document app with a Tiskárny button, a printer list, one printer's queue, and the print sheet.
import { useEffect, useState } from "react";
import { ActionSheet, AppBar, AppBody, BottomSheet, IconButton, ListRow, MobileApp, PrimaryButton, PrinterIcon, Section, SelectRow, Toast } from "../../mock-mobile";
import type { TestComponentProps } from "../../test-types";
import { useAutoComplete } from "../_shared";
import { initialState, PRINTER_STATUS_CS, printerLine, score, STATUS_CS, step, waitingCount, wrongActionOf, type Action, type PrinterId, type State } from "./score";
import { getVariant } from "./variants";

const pagesCs = (n: number) => `${n} ${n === 1 ? "strana" : n < 5 ? "strany" : "stran"}`;

export default function MobileComponent({ variant, role, report, complete, fail, disabled }: TestComponentProps) {
  const v = getVariant(variant, role);
  const [state, setState] = useState<State>(() => initialState(v));
  const [detail, setDetail] = useState(false); // inside the printers: one printer's queue
  const [jobSheet, setJobSheet] = useState(false);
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

  const name: Record<PrinterId, string> = {
    ward: v.printer,
    other: v.otherPrinter,
  };
  const p = state.panelPrinter;
  const back = () => {
    if (detail) setDetail(false);
    else act({ type: "closePanel" });
  };

  let screen;
  if (state.panelOpen && detail) {
    const jobs = state.jobs.filter((j) => j.printer === p);
    const st = state.printers[p];
    screen = (
      <>
        <AppBar
          title={name[p]}
          subtitle={printerLine(state, p)}
          onBack={back}
          helpId="bar"
          actions={
            <button
              type="button"
              disabled={disabled}
              onClick={() => act({ type: "cancelAll" })}
              className="min-h-11 rounded-lg px-2.5 text-sm font-medium text-slate-700 active:bg-slate-100"
            >
              Zrušit vše
            </button>
          }
        />
        <AppBody>
          <div className="px-4 pt-3">
            <button
              type="button"
              data-help-id="resume"
              disabled={disabled || st === "offline"}
              onClick={() => act({ type: "togglePause" })}
              className="flex min-h-12 w-full items-center justify-center rounded-2xl border border-slate-300 bg-white text-base font-semibold text-slate-800 shadow-2xs active:bg-slate-100 disabled:opacity-40"
            >
              {st === "paused" ? "Pokračovat v tisku" : "Pozastavit tisk"}
            </button>
          </div>
          <Section title="Úlohy">
            {jobs.length === 0 && <p className="px-4 py-3 text-base text-slate-600">Ve frontě nejsou žádné dokumenty.</p>}
            {jobs.map((j) => (
              <ListRow
                key={j.id}
                helpId={"job-" + j.id}
                title={j.name}
                subtitle={
                  <span className={j.status === "error" ? "font-semibold text-red-800" : ""}>
                    {j.status === "error" ? "⚠ " : ""}
                    {STATUS_CS[j.status]} · {j.owner} · {pagesCs(j.pages)}
                  </span>
                }
                disabled={disabled || j.status === "done" || j.status === "cancelled"}
                onClick={() => {
                  act({ type: "select", id: j.id });
                  setJobSheet(true);
                }}
                trailing={<span className="text-xl leading-none text-slate-400">›</span>}
              />
            ))}
          </Section>
          <p className="px-5 pt-3 text-sm text-slate-500">Klepnutím na úlohu ji můžete zrušit nebo restartovat.</p>
        </AppBody>
      </>
    );
  } else if (state.panelOpen) {
    screen = (
      <>
        <AppBar title="Tiskárny" subtitle="Tiskárny a fronty tisku" onBack={back} helpId="bar" />
        <AppBody>
          <Section title="Tiskárny">
            {(["ward", "other"] as PrinterId[]).map((id) => {
              const line = printerLine(state, id);
              const warn = line !== PRINTER_STATUS_CS.ready;
              return (
                <ListRow
                  key={id}
                  helpId={"printer-" + id}
                  title={name[id]}
                  subtitle={
                    <span className={warn ? "font-semibold text-red-800" : ""}>
                      {warn ? "⚠ " : ""}
                      {line} · ve frontě {waitingCount(state, id)}
                    </span>
                  }
                  disabled={disabled}
                  onClick={() => {
                    act({ type: "showPrinter", printer: id });
                    setDetail(true);
                  }}
                  trailing={<span className="text-xl leading-none text-slate-400">›</span>}
                />
              );
            })}
          </Section>
        </AppBody>
      </>
    );
  } else {
    screen = (
      <>
        <AppBar
          title={v.docTitle}
          subtitle={v.app.split(" – ")[0]}
          actions={
            <>
              <button
                type="button"
                data-help-id="printers"
                disabled={disabled}
                onClick={() => {
                  act({ type: "openPanel" });
                  setDetail(false);
                }}
                className="min-h-11 rounded-lg px-2.5 text-sm font-semibold text-sky-700 active:bg-slate-100"
              >
                Tiskárny
              </button>
              <IconButton label="Tisk" helpId="print" icon={<PrinterIcon className="size-6" />} disabled={disabled} onClick={() => act({ type: "openPrint" })} />
            </>
          }
        />
        <AppBody padded>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="text-lg font-semibold">{v.docTitle}</h3>
            {v.docLines.map((l) => (
              <p key={l} className="mt-2 text-slate-700">
                {l}
              </p>
            ))}
          </div>
        </AppBody>
      </>
    );
  }

  return (
    <MobileApp>
      {screen}

      <BottomSheet open={state.dialogOpen} title="Tisk" onClose={() => act({ type: "closePrint" })}>
        <div className="divide-y divide-slate-100">
          <SelectRow
            label="Tiskárna"
            helpId="printer-select"
            value={state.dialogPrinter}
            disabled={disabled}
            onChange={(x) => act({ type: "choosePrinter", printer: x as PrinterId })}
            options={(["ward", "other"] as PrinterId[]).map((id) => ({
              value: id,
              label: name[id],
              note: printerLine(state, id),
              helpId: "opt-" + id,
            }))}
          />
          <ListRow title="Stránky" trailing={<span className="font-semibold text-slate-900">Vše ({v.pages})</span>} />
          <ListRow title="Kopie" trailing={<span className="font-semibold text-slate-900">1</span>} />
        </div>
        <div className="p-4">
          <PrimaryButton data-help-id="print-go" disabled={disabled} onClick={() => act({ type: "print" })}>
            Tisknout
          </PrimaryButton>
        </div>
      </BottomSheet>

      <ActionSheet
        open={jobSheet}
        title={state.jobs.find((j) => j.id === state.selected)?.name}
        onClose={() => setJobSheet(false)}
        actions={[
          {
            id: "cancel",
            label: "Zrušit úlohu",
            tone: "danger",
            helpId: "cancel",
          },
          { id: "restart", label: "Restartovat" },
        ]}
        onAction={(id) => act({ type: id === "cancel" ? "cancel" : "restart" })}
      />

      <Toast show={state.printed} text="Vytištěno" />
    </MobileApp>
  );
}
