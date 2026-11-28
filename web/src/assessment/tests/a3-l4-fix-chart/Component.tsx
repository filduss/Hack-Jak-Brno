"use client";
import { useEffect, useState } from "react";
import { Highlight, MiniChart, PcButton, Screen, Select, SettingsPanel, SuccessFlash, TextInput, Toggle, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, problemsIn, score, type ChartType, type State } from "./score";
import { VARIANTS } from "./variants";

export default function Component({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));

  useRetryUnlock(attempt, () => setState((st) => ({ ...st, inserted: false })));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const s = state.settings;
  const now = problemsIn(s, v);
  const set = (patch: Partial<typeof s>) => !disabled && !state.inserted && setState((st) => ({ ...st, settings: { ...st.settings, ...patch } }));

  const insert = () => {
    if (disabled || state.inserted) return;
    setState((st) => ({ ...st, inserted: true }));
    complete();
  };

  return (
    <Screen>
      <Window title="Čtvrtletní zpráva kvality – graf" icon="📊" x={30} y={20} width={900} height={510}>
        <div className="flex h-full">
          <div className="w-[600px] shrink-0 p-2">
            <MiniChart data={v.data} type={s.type} yMin={s.yMin === "zero" ? 0 : "auto"} sortByValue={s.sort === "value"} title={s.title} showValues={s.showValues} width={584} height={330} unit={v.unit} />
            <table className="mt-2 w-full text-[13px]">
              <thead>
                <tr>
                  {v.data.map((d) => (
                    <th key={d.label} className="border border-slate-300 px-1">
                      {d.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {v.data.map((d) => (
                    <td key={d.label} className="border border-slate-300 px-1 text-center">
                      {d.value}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <div className="flex w-[300px] flex-col justify-between border-l border-slate-300 p-3">
            <SettingsPanel title="Nastavení grafu">
              <Highlight active={helpActive && now.has("pieTimeSeries")} label="ne koláč">
                <Select
                  data-help-id="type"
                  label="Typ grafu"
                  value={s.type}
                  disabled={disabled}
                  onChange={(type) => set({ type: type as ChartType })}
                  options={[
                    { value: "bar", label: "Sloupcový" },
                    { value: "line", label: "Spojnicový" },
                    { value: "pie", label: "Koláčový" },
                  ]}
                />
              </Highlight>
              <Highlight active={helpActive && now.has("truncatedAxis")} label="od nuly">
                <Select
                  data-help-id="ymin"
                  label="Osa Y začíná"
                  value={s.yMin}
                  disabled={disabled || s.type === "pie"}
                  onChange={(yMin) => set({ yMin: yMin as "auto" | "zero" })}
                  options={[
                    { value: "auto", label: "Automaticky" },
                    { value: "zero", label: "Od nuly" },
                  ]}
                />
              </Highlight>
              <Highlight active={helpActive && now.has("unsortedTime")} label="chronologicky">
                <Select
                  data-help-id="sort"
                  label="Řazení"
                  value={s.sort}
                  disabled={disabled}
                  onChange={(sort) => set({ sort: sort as "chrono" | "value" })}
                  options={[
                    { value: "chrono", label: "Chronologicky" },
                    { value: "value", label: "Podle hodnoty" },
                  ]}
                />
              </Highlight>
              <Highlight active={helpActive && now.has("wrongTitle")} label="rok?">
                <TextInput data-help-id="title" label="Titulek" value={s.title} disabled={disabled} onChange={(title) => set({ title })} />
              </Highlight>
              <Toggle label="Zobrazit hodnoty" checked={s.showValues} disabled={disabled} onChange={(showValues) => set({ showValues })} />
            </SettingsPanel>
            <PcButton primary disabled={disabled} onClick={insert}>
              Vložit do zprávy
            </PcButton>
          </div>
        </div>
      </Window>
      <SuccessFlash show={state.inserted} text="Vloženo" />
    </Screen>
  );
}
