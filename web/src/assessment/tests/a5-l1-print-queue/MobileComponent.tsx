"use client";
import { useEffect, useRef, useState } from "react";
import {
  ActionSheet,
  AppBar,
  AppBody,
  BottomSheet,
  IconButton,
  ListRow,
  MobileApp,
  MoreIcon,
  PrimaryButton,
  PrinterIcon,
  Section,
  Toast,
} from "../../mock-mobile";
import { HelpOutline } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, nextStep, score, STATUS_CS, step, type Action, type State } from "./score";
import { getVariant } from "./variants";

export default function MobileComponent({ variant, role, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = getVariant(variant, role);
  const [state, setState] = useState<State>(() => initialState(v));
  const [menuOpen, setMenuOpen] = useState(false);
  const [jobSheet, setJobSheet] = useState(false);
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

  const next = helpActive && !menuOpen && !jobSheet ? nextStep(state) : null;
  const waiting = state.jobs.some((j) => j.mine && j.status === "waiting");

  return (
    <MobileApp>
      {state.queueOpen ? (
        <>
          <AppBar
            title="Fronta tisku"
            subtitle={v.printer}
            onBack={() => act({ type: "closeQueue" })}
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
            <Section title="Úlohy">
              {state.jobs.map((j) => (
                <ListRow
                  key={j.id}
                  helpId={"job-" + j.id}
                  title={j.name}
                  subtitle={
                    <span className={j.status === "error" ? "font-semibold text-red-800" : ""}>
                      {j.status === "error" ? "⚠ " : ""}
                      {STATUS_CS[j.status]} · {j.owner} · {j.pages} {j.pages === 1 ? "strana" : j.pages < 5 ? "strany" : "stran"}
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
      ) : (
        <>
          <AppBar
            title={v.docTitle}
            subtitle={v.app.split(" – ")[0]}
            actions={
              <>
                <IconButton label="Tisk" helpId="print" icon={<PrinterIcon className="size-6" />} disabled={disabled} onClick={() => act({ type: "openPrint" })} />
                <IconButton label="Další možnosti" icon={<MoreIcon className="size-6" />} disabled={disabled} onClick={() => setMenuOpen(true)} />
              </>
            }
          />
          {waiting && (
            <button
              type="button"
              data-help-id="queue"
              disabled={disabled}
              onClick={() => act({ type: "openQueue" })}
              className="os-pop-in mx-3 mt-2 flex min-h-14 shrink-0 flex-col rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-left shadow-md active:bg-slate-50"
            >
              <span className="font-semibold text-slate-900">Tisk čeká ve frontě</span>
              <span className="text-sm text-slate-600">Předchozí úloha hlásí problém. Klepnutím otevřete frontu.</span>
            </button>
          )}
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
      )}

      <ActionSheet
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        actions={[
          { id: "print", label: "Tisk" },
          { id: "pdf", label: "Uložit jako PDF" },
          { id: "share", label: "Sdílet" },
        ]}
        onAction={(id) => {
          if (id === "print") act({ type: "openPrint" });
          else if (id === "pdf") {
            act({ type: "exportPdf" });
            setFlash("Uloženo jako PDF");
          }
        }}
      />

      <BottomSheet open={state.dialogOpen} title="Tisk" onClose={() => act({ type: "closePrint" })}>
        <div className="divide-y divide-slate-100">
          <ListRow title="Tiskárna" subtitle={`${v.printer} · Připravená`} />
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
          { id: "cancel", label: "Zrušit úlohu", tone: "danger", helpId: "cancel" },
          { id: "restart", label: "Restartovat" },
        ]}
        onAction={(id) => act({ type: id === "cancel" ? "cancel" : "restart" })}
      />

      <HelpOutline active={next === "print"} helpId="print" label="Tisk" />
      <HelpOutline active={next === "printButton"} helpId="print-go" label="Tisknout" />
      <HelpOutline active={next === "queue"} helpId="queue" label="Fronta" />
      <HelpOutline active={next === "stuck" || next === "cancel"} helpId="job-stuck" label="Tato úloha" />
      <HelpOutline active={helpActive && jobSheet && state.selected === "stuck"} helpId="cancel" label="Zrušit" />
      <Toast show={state.printed || flash !== ""} text={state.printed ? "Vytištěno" : flash} />
    </MobileApp>
  );
}
