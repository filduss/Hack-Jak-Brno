"use client";
import { useEffect, useState } from "react";
import {
  AppBar,
  AppBody,
  BottomBar,
  CheckRow,
  Chip,
  ListRow,
  MobileApp,
  MobileInput,
  PrimaryButton,
  Section,
  SelectRow,
  type SheetOption,
} from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, matchedIds, score, type Actions, type Condition, type FieldKey, type Op, type State } from "./score";
import { VARIANTS } from "./variants";

const FIELDS: SheetOption[] = [
  { value: "from", label: "Odesílatel" },
  { value: "subject", label: "Předmět" },
  { value: "body", label: "Text zprávy" },
];
const OPS: SheetOption[] = [
  { value: "contains", label: "obsahuje" },
  { value: "equals", label: "je přesně" },
  { value: "notContains", label: "neobsahuje" },
];
const COLORS: { value: Actions["flagColor"]; label: string }[] = [
  { value: "red", label: "červená" },
  { value: "orange", label: "oranžová" },
  { value: "green", label: "zelená" },
  { value: "blue", label: "modrá" },
];
const FOLDERS: SheetOption[] = [
  { value: "lab", label: "Laboratoř" },
  { value: "transfuze", label: "Transfuze" },
  { value: "nis", label: "NIS" },
  { value: "archiv", label: "Archiv" },
];

export default function MobileComponent({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useRetryUnlock(attempt, () => setState((s) => ({ ...s, saved: false })));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const locked = disabled || state.saved;
  const matched = matchedIds(state.conditions, v.inbox);
  const setCond = (i: number, patch: Partial<Condition>) =>
    !locked && setState((s) => ({ ...s, conditions: s.conditions.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));
  const setAct = (patch: Partial<Actions>) => !locked && setState((s) => ({ ...s, actions: { ...s.actions, ...patch } }));

  const save = () => {
    if (locked) return;
    setState((s) => ({ ...s, saved: true }));
    complete();
  };

  const req = v.required;

  return (
    <MobileApp>
      <AppBar title="Nové pravidlo" subtitle="Pošta – automatizace" />
      <AppBody>
        <Section title="Když">
          <div className="divide-y divide-slate-200">
            {state.conditions.map((c, i) => (
              <div key={i} className="space-y-1 py-2">
                <div className="flex items-center justify-between px-4 pt-1">
                  <span className="text-xs font-semibold uppercase text-slate-500">
                    {i === 0 ? "Podmínka 1" : `a podmínka ${i + 1}`}
                  </span>
                  {i >= 2 && (
                    <button
                      type="button"
                      disabled={locked}
                      onClick={() => setState((s) => ({ ...s, conditions: s.conditions.filter((_, j) => j !== i) }))}
                      className="min-h-11 px-2 text-sm font-semibold text-red-700"
                    >
                      Odebrat
                    </button>
                  )}
                </div>
                <SelectRow label="Pole" value={c.field} options={FIELDS} disabled={locked} onChange={(field) => setCond(i, { field: field as FieldKey })} />
                <SelectRow label="Podmínka" value={c.op} options={OPS} disabled={locked} onChange={(op) => setCond(i, { op: op as Op })} />
                <div className="px-4 py-1">
                  <Highlight active={helpActive && i < 2 && c.value.trim() === ""} label={i === 0 ? "odesílatel" : "předmět"} badgeSide="right">
                    <MobileInput
                      placeholder="Hledaný text…"
                      value={c.value}
                      disabled={locked}
                      onChange={(e) => setCond(i, { value: e.target.value })}
                    />
                  </Highlight>
                </div>
              </div>
            ))}
            {state.conditions.length < 3 && (
              <div className="p-3">
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => setState((s) => ({ ...s, conditions: [...s.conditions, { field: "body", op: "contains", value: "" }] }))}
                  className="flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-sm font-semibold text-slate-800 active:bg-slate-100"
                >
                  + Přidat podmínku
                </button>
              </div>
            )}
          </div>
        </Section>

        <Section title="Pak">
          <Highlight active={helpActive && !!req.flagColor && !(state.actions.flag && state.actions.flagColor === req.flagColor)} label="zaškrtnout" badgeSide="right">
            <div>
              <CheckRow label="Označit barvou" checked={state.actions.flag} disabled={locked} onChange={(flag) => setAct({ flag })} />
              <div className="flex flex-wrap gap-2 px-4 pb-3 pl-13">
                {COLORS.map((c) => (
                  <Chip
                    key={c.value}
                    label={c.label}
                    selected={state.actions.flagColor === c.value}
                    disabled={locked}
                    onClick={() => setAct({ flag: true, flagColor: c.value })}
                  />
                ))}
              </div>
            </div>
          </Highlight>

          <Highlight active={helpActive && !!req.alert && !state.actions.alert} label="zaškrtnout" badgeSide="right">
            <CheckRow label="Zobrazit upozornění" checked={state.actions.alert} disabled={locked} onChange={(alert) => setAct({ alert })} />
          </Highlight>

          <Highlight active={helpActive && !!req.moveFolder && !(state.actions.move && state.actions.moveFolder === req.moveFolder)} label="zaškrtnout" badgeSide="right">
            <div>
              <CheckRow label="Přesunout do složky" checked={state.actions.move} disabled={locked} onChange={(move) => setAct({ move })} />
              <SelectRow
                label="Cílová složka"
                value={state.actions.moveFolder}
                options={FOLDERS}
                disabled={locked}
                onChange={(moveFolder) => setAct({ move: true, moveFolder: moveFolder as Actions["moveFolder"] })}
              />
            </div>
          </Highlight>

          <CheckRow label="Smazat" checked={state.actions.del} disabled={locked} onChange={(del) => setAct({ del })} />
        </Section>

        <Section title={`Náhled — zachytí ${matched.length} z ${v.inbox.length} zpráv`}>
          {v.inbox.map((m) => (
            <ListRow
              key={m.id}
              selected={matched.includes(m.id)}
              title={m.subject}
              subtitle={`${m.from} — ${m.body}`}
              trailing={matched.includes(m.id) ? <span className="rounded bg-sky-700 px-2 py-0.5 text-xs font-semibold text-white">Shoda</span> : undefined}
            />
          ))}
        </Section>
      </AppBody>

      <BottomBar>
        <PrimaryButton disabled={locked} onClick={save}>
          Uložit pravidlo
        </PrimaryButton>
      </BottomBar>
    </MobileApp>
  );
}
