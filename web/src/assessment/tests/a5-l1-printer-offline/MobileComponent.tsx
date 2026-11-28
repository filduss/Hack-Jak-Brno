"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, BottomBar, ChevronRightIcon, ListRow, MobileApp, OptionSheet, PrimaryButton, Section, Toast } from "../../mock-mobile";
import { HelpOutline } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type State } from "./score";
import { SUFFIX, VARIANTS } from "./variants";

const NOTE: Record<keyof typeof SUFFIX, string> = {
  offline: "Offline – nedostupná",
  online: "Připravená",
  pdf: "Uloží soubor PDF",
  fax: "Odešle faxem",
};

export default function MobileComponent({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));
  const [sheetOpen, setSheetOpen] = useState(false);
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
    } else if (printer.kind === "online") end("printed", `Odesláno na tiskárnu ${printer.name}`);
    else if (printer.kind === "pdf") end("pdf", "Uloženo jako PDF");
    else end("fax", "Odesláno na fax");
  };

  const onlineSelected = printer.kind === "online";

  return (
    <MobileApp>
      <AppBar
        title="Tisk"
        subtitle="Propouštěcí zpráva"
        actions={
          <button
            type="button"
            disabled={disabled || state.result !== null}
            onClick={() => !disabled && !state.result && end("cancelled", "Tisk zrušen")}
            className="min-h-11 rounded-lg px-3 text-sm font-medium text-slate-700 active:bg-slate-100"
          >
            Zrušit
          </button>
        }
      />

      <AppBody>
        <div className="m-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">Propouštěcí zpráva</p>
          <p className="mt-1">Pacient byl propuštěn do domácí péče. Kontrola u praktického lékaře do 7 dnů.</p>
        </div>

        <div
          key={shake}
          className={`mx-4 mb-3 flex items-center gap-2 rounded-xl border border-amber-500 bg-amber-50 px-3 py-2.5 text-sm font-medium text-slate-900 ${
            shake ? "shake" : ""
          }`}
        >
          <span aria-hidden>⚠</span>
          <span>{failMsg ? "Tisk se nezdařil – tiskárna není připojena." : `Tiskárna „${def.name}“ není připojena.`}</span>
        </div>

        <Section title="Nastavení tisku">
          <ListRow
            title="Tiskárna"
            subtitle={`${printer.name} (${NOTE[printer.kind]})`}
            helpId="printer"
            disabled={disabled}
            onClick={() => !disabled && setSheetOpen(true)}
            trailing={<ChevronRightIcon className="size-5" />}
          />
          <ListRow title="Kopie" trailing={<span className="text-base font-semibold text-slate-900">1</span>} />
        </Section>
      </AppBody>

      <BottomBar>
        <PrimaryButton data-help-id="print" disabled={disabled || state.result !== null} onClick={doPrint}>
          Tisknout
        </PrimaryButton>
      </BottomBar>

      <OptionSheet
        open={sheetOpen}
        title="Vyberte tiskárnu"
        value={state.selected}
        onClose={() => setSheetOpen(false)}
        onPick={(selected) => {
          setState((s) => ({ ...s, selected }));
          setFailMsg(false);
        }}
        options={v.printers.map((p) => ({
          value: p.id,
          label: p.name,
          note: NOTE[p.kind],
          helpId: p.kind === "online" ? "printer-online" : undefined,
        }))}
      />

      <HelpOutline active={helpActive && !onlineSelected && !sheetOpen} helpId="printer" label="1. Tiskárna" />
      <HelpOutline active={helpActive && sheetOpen} helpId="printer-online" label="2. Připravená" />
      <HelpOutline active={helpActive && onlineSelected} helpId="print" label="3. Tisknout" />
      <Toast show={flash !== ""} text={flash} />
    </MobileApp>
  );
}
