"use client";
import { useEffect, useState } from "react";
import { Dialog, Highlight, NisWindow, PcButton, Screen, Select, SuccessFlash } from "../../mock-os";
import { PATIENTS } from "../../mock-data/people";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type State } from "./score";
import { SUFFIX, VARIANTS } from "./variants";

export default function Component({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));
  const [shake, setShake] = useState(0);
  const [failMsg, setFailMsg] = useState(false);
  const [flash, setFlash] = useState("");

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const printer = v.printers.find((p) => p.id === state.selected)!;
  const def = v.printers.find((p) => p.id === v.defaultId)!;

  const end = (result: NonNullable<State["result"]>, text: string, delay = 500) => {
    setState((s) => ({ ...s, result }));
    setFlash(text);
    window.setTimeout(complete, delay);
  };

  const doPrint = () => {
    if (disabled || state.result) return;
    if (printer.kind === "offline") {
      setState((s) => ({ ...s, offlineRetries: s.offlineRetries + 1 }));
      setFailMsg(true);
      setShake((n) => n + 1);
    } else if (printer.kind === "online") end("printed", `🖨 Odesláno na tiskárnu ${printer.name}`);
    else if (printer.kind === "pdf") end("pdf", "Uloženo jako PDF");
    else end("fax", "Odesláno na fax");
  };

  const cancel = () => {
    if (disabled || state.result) return;
    end("cancelled", "Tisk zrušen");
  };

  const onlineSelected = printer.kind === "online";
  return (
    <Screen>
      <NisWindow title="NIS – Propouštěcí zpráva" patient={PATIENTS[0]} tabs={["Zprávy"]} activeTab="Zprávy">
        <h3 className="text-xl font-semibold">Propouštěcí zpráva</h3>
        <p className="mt-2 text-slate-700">Pacient byl propuštěn do domácí péče. Kontrola u praktického lékaře do 7 dnů.</p>
      </NisWindow>
      <Dialog
        open
        title="Tisk"
        width={520}
        footer={
          <>
            <PcButton disabled={disabled} onClick={cancel}>
              Zrušit
            </PcButton>
            <Highlight active={helpActive && onlineSelected} label="2. Tisknout">
              <PcButton primary data-help-id="print" disabled={disabled} onClick={doPrint}>
                Tisknout
              </PcButton>
            </Highlight>
          </>
        }
      >
        <div key={shake} className={`mb-4 flex items-center gap-2 rounded border-2 border-amber-600 bg-amber-50 px-3 py-2 text-base ${shake ? "shake" : ""}`}>
          <span aria-hidden>⚠</span>
          <span>{failMsg ? "Tisk se nezdařil – tiskárna není připojena." : `Tiskárna „${def.name}“ není připojena.`}</span>
        </div>
        <Highlight active={helpActive && printer.kind === "offline"} label="1. Jiná tiskárna">
          <Select
            label="Tiskárna:"
            data-help-id="printer"
            value={state.selected}
            disabled={disabled}
            options={v.printers.map((p) => ({ value: p.id, label: p.name + SUFFIX[p.kind] }))}
            onChange={(selected) => {
              setState((s) => ({ ...s, selected }));
              setFailMsg(false);
            }}
          />
        </Highlight>
        <div className="mt-2 flex min-h-11 items-center justify-between">
          <span className="text-base font-medium">Kopie:</span>
          <span className="flex h-11 w-16 items-center justify-center rounded border-2 border-slate-400 bg-slate-50">1</span>
        </div>
      </Dialog>
      <SuccessFlash show={flash !== ""} text={flash} />
    </Screen>
  );
}
