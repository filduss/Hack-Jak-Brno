"use client";
import { useEffect, useState } from "react";
import { Checkbox, Highlight, MailList, PcButton, Screen, SuccessFlash, TextInput, Window, type MailMessage } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, matchedIds, score, type Actions, type Condition, type FieldKey, type Op, type State } from "./score";
import { VARIANTS } from "./variants";

const FIELDS = [
  { value: "from", label: "Odesílatel" },
  { value: "subject", label: "Předmět" },
  { value: "body", label: "Text zprávy" },
];
const OPS = [
  { value: "contains", label: "obsahuje" },
  { value: "equals", label: "je přesně" },
  { value: "notContains", label: "neobsahuje" },
];
const COLORS = [
  { value: "red", label: "červená" },
  { value: "orange", label: "oranžová" },
  { value: "green", label: "zelená" },
  { value: "blue", label: "modrá" },
];
const FOLDERS = [
  { value: "lab", label: "Laboratoř" },
  { value: "transfuze", label: "Transfuze" },
  { value: "nis", label: "NIS" },
  { value: "archiv", label: "Archiv" },
];

export default function Component({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useRetryUnlock(attempt, () => setState((s) => ({ ...s, saved: false })));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const matched = matchedIds(state.conditions, v.inbox);
  const messages: MailMessage[] = v.inbox.map((m) => ({ id: m.id, fromName: m.from, fromAddress: m.from, subject: m.subject, date: "dnes", body: m.body }));

  const setCond = (i: number, patch: Partial<Condition>) => !disabled && !state.saved && setState((s) => ({ ...s, conditions: s.conditions.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));
  const setAct = (patch: Partial<Actions>) => !disabled && !state.saved && setState((s) => ({ ...s, actions: { ...s.actions, ...patch } }));

  const save = () => {
    if (disabled || state.saved) return;
    setState((s) => ({ ...s, saved: true }));
    complete();
  };

  const req = v.required;
  return (
    <Screen>
      <Window title="Pošta – Pravidla" icon="✉️">
        <div className="flex h-full flex-col">
          <div className="h-[226px] shrink-0 overflow-auto border-b-2 border-slate-400">
            <MailList compact messages={messages} highlightIds={matched} />
          </div>
          <div className="min-h-0 flex-1 space-y-1 overflow-auto p-2 text-sm">
            {state.conditions.map((c, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-9 text-sm font-semibold">{i === 0 ? "Když:" : "a"}</span>
                <select aria-label="Pole" value={c.field} disabled={disabled} onChange={(e) => setCond(i, { field: e.target.value as FieldKey })} className="h-10 rounded border-2 border-slate-600 px-1 text-sm">
                  {FIELDS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                </select>
                <select aria-label="Operátor" value={c.op} disabled={disabled} onChange={(e) => setCond(i, { op: e.target.value as Op })} className="h-10 rounded border-2 border-slate-600 px-1 text-sm">
                  {OPS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                </select>
                <Highlight active={helpActive && i < 2 && c.value.trim() === ""} label={i === 0 ? "odesílatel" : "předmět"} className="w-60">
                  <TextInput data-help-id={`cond-${i}-value`} value={c.value} disabled={disabled} onChange={(value) => setCond(i, { value })} />
                </Highlight>
                {i >= 2 && (
                  <button type="button" aria-label="Odebrat podmínku" disabled={disabled} onClick={() => setState((s) => ({ ...s, conditions: s.conditions.filter((_, j) => j !== i) }))} className="size-10 rounded border-2 border-slate-500">
                    ×
                  </button>
                )}
              </div>
            ))}
            {state.conditions.length < 3 && (
              <button type="button" disabled={disabled} onClick={() => setState((s) => ({ ...s, conditions: [...s.conditions, { field: "body", op: "contains", value: "" }] }))} className="ml-11 min-h-10 rounded border-2 border-slate-500 px-3 text-sm">
                + podmínka
              </button>
            )}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-0">
              <span className="w-9 text-sm font-semibold">Pak:</span>
              <Highlight active={helpActive && !!req.flagColor && !(state.actions.flag && state.actions.flagColor === req.flagColor)} label="zaškrtnout">
                <span className="flex items-center gap-2" data-help-id="act-flag">
                  <Checkbox label="Označit barvou" checked={state.actions.flag} disabled={disabled} onChange={(flag) => setAct({ flag })} />
                  <select aria-label="Barva" value={state.actions.flagColor} disabled={disabled} onChange={(e) => setAct({ flagColor: e.target.value as Actions["flagColor"] })} className="h-10 rounded border-2 border-slate-600 px-1.5 text-sm">
                    {COLORS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                  </select>
                </span>
              </Highlight>
              <Highlight active={helpActive && !!req.alert && !state.actions.alert} label="zaškrtnout">
                <span data-help-id="act-alert">
                  <Checkbox label="Zobrazit upozornění" checked={state.actions.alert} disabled={disabled} onChange={(alert) => setAct({ alert })} />
                </span>
              </Highlight>
              <Highlight active={helpActive && !!req.moveFolder && !(state.actions.move && state.actions.moveFolder === req.moveFolder)} label="zaškrtnout">
                <span className="flex items-center gap-2" data-help-id="act-move">
                  <Checkbox label="Přesunout do složky" checked={state.actions.move} disabled={disabled} onChange={(move) => setAct({ move })} />
                  <select aria-label="Složka" value={state.actions.moveFolder} disabled={disabled} onChange={(e) => setAct({ moveFolder: e.target.value as Actions["moveFolder"] })} className="h-10 rounded border-2 border-slate-600 px-1.5 text-sm">
                    {FOLDERS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                  </select>
                </span>
              </Highlight>
              <Checkbox label="Smazat" checked={state.actions.del} disabled={disabled} onChange={(del) => setAct({ del })} />
            </div>
            <div className="flex items-center justify-between pt-1">
              <p className="text-base font-medium">Náhled: Pravidlo zachytí {matched.length} z {v.inbox.length} zpráv</p>
              <PcButton primary disabled={disabled} onClick={save}>
                Uložit pravidlo
              </PcButton>
            </div>
          </div>
        </div>
      </Window>
      <SuccessFlash show={state.saved} text="Pravidlo uloženo" />
    </Screen>
  );
}
