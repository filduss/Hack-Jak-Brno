"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, BottomBar, MobileApp, MobileInput, PrimaryButton, Section, SelectRow, SwitchRow, type SheetOption } from "../../mock-mobile";
import { Highlight, MiniChart } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, problemsIn, score, type ChartType, type State } from "./score";
import { VARIANTS } from "./variants";

const TYPES: SheetOption[] = [
  { value: "bar", label: "Sloupcový" },
  { value: "line", label: "Spojnicový" },
  { value: "pie", label: "Koláčový" },
];
const SORTS: SheetOption[] = [
  { value: "chrono", label: "Chronologicky" },
  { value: "value", label: "Podle hodnoty" },
];

export default function MobileComponent({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));

  useRetryUnlock(attempt, () => setState((st) => ({ ...st, inserted: false })));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const s = state.settings;
  const now = problemsIn(s, v);
  const locked = disabled || state.inserted;
  const set = (patch: Partial<typeof s>) => !locked && setState((st) => ({ ...st, settings: { ...st.settings, ...patch } }));

  const insert = () => {
    if (locked) return;
    setState((st) => ({ ...st, inserted: true }));
    complete();
  };

  return (
    <MobileApp>
      <AppBar title="Graf do zprávy" subtitle="Čtvrtletní zpráva kvality" />
      <AppBody>
        <div className="bg-white p-3">
          <MiniChart
            data={v.data}
            type={s.type}
            yMin={s.yMin === "zero" ? 0 : "auto"}
            sortByValue={s.sort === "value"}
            title={s.title}
            showValues={s.showValues}
            width={340}
            height={220}
            unit={v.unit}
            responsive
          />
          <p className="mt-2 text-xs text-slate-600">
            Data ({v.unit}): {v.data.map((d) => `${d.label}: ${d.value}`).join(" · ")}
          </p>
        </div>

        <Section title="Úpravy grafu">
          <Highlight active={helpActive && now.has("pieTimeSeries")} label="ne koláč" badgeSide="right">
            <SelectRow
              label="Typ grafu"
              value={s.type}
              options={TYPES}
              disabled={locked}
              onChange={(type) => set({ type: type as ChartType })}
            />
          </Highlight>

          <Highlight active={helpActive && now.has("truncatedAxis")} label="od nuly" badgeSide="right">
            <SwitchRow
              label="Osa Y od nuly"
              checked={s.yMin === "zero"}
              disabled={locked || s.type === "pie"}
              onChange={(on) => set({ yMin: on ? "zero" : "auto" })}
            />
          </Highlight>

          <Highlight active={helpActive && now.has("unsortedTime")} label="chronologicky" badgeSide="right">
            <SelectRow
              label="Řazení"
              value={s.sort}
              options={SORTS}
              disabled={locked}
              onChange={(sort) => set({ sort: sort as "chrono" | "value" })}
            />
          </Highlight>

          <div className="px-4 py-2.5">
            <Highlight active={helpActive && now.has("wrongTitle")} label="rok?" badgeSide="right">
              <MobileInput
                label="Titulek"
                value={s.title}
                disabled={locked}
                onChange={(e) => set({ title: e.target.value })}
              />
            </Highlight>
          </div>

          <SwitchRow
            label="Zobrazit hodnoty"
            checked={s.showValues}
            disabled={locked}
            onChange={(showValues) => set({ showValues })}
          />
        </Section>
      </AppBody>

      <BottomBar>
        <PrimaryButton disabled={locked} onClick={insert}>
          Vložit do zprávy
        </PrimaryButton>
      </BottomBar>
    </MobileApp>
  );
}
