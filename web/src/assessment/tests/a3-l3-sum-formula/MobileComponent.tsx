"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, MobileApp, Section } from "../../mock-mobile";
import type { TestComponentProps } from "../../test-types";
import { fmt, initialState, resultOf, score, totalRow, type FormulaId, type State } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, complete, disabled }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const choose = (id: FormulaId) => {
    if (disabled || state.choice) return;
    setState({ choice: id });
    window.setTimeout(complete, 900);
  };

  const total = `B${totalRow(v)}`;

  return (
    <MobileApp>
      <AppBar title="Tabulky" subtitle={v.file} />
      <AppBody padded>
        <table className="w-full border-collapse text-sm" aria-label={v.file}>
          <thead>
            <tr>
              <th className="w-8 border border-slate-300 bg-slate-100" />
              <th className="border border-slate-300 bg-slate-100 px-2 text-left">A · {v.headers.A}</th>
              <th className="border border-slate-300 bg-slate-100 px-2 text-right">B · {v.headers.B}</th>
            </tr>
          </thead>
          <tbody>
            {v.rows.map((r, i) => (
              <tr key={r.item}>
                <td className="border border-slate-300 bg-slate-100 text-center text-slate-600">{i + 2}</td>
                <td className="border border-slate-300 px-2 py-1">{r.item}</td>
                <td className="border border-slate-300 px-2 py-1 text-right tabular-nums">{fmt(r.qty)}</td>
              </tr>
            ))}
            <tr>
              <td className="border border-slate-300 bg-slate-100 text-center text-slate-600">{totalRow(v)}</td>
              <td className="border border-slate-300 px-2 py-1 font-semibold">Celkem</td>
              <td className="border-2 border-sky-600 px-2 py-1 text-right font-semibold tabular-nums">
                {state.choice ? fmt(resultOf(state.choice, v)) : ""}
              </td>
            </tr>
          </tbody>
        </table>
        <Section title={`Vzorec do buňky ${total}`}>
          <div className="flex flex-col gap-2 p-3">
            {v.formulas.map((f) => {
              const picked = state.choice === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={picked}
                  disabled={disabled || (!!state.choice && !picked)}
                  onClick={() => choose(f.id)}
                  className={`flex min-h-12 items-center rounded-xl border px-4 text-left font-mono text-base ${
                    picked ? "border-sky-600 bg-sky-600 text-white" : "border-slate-300 bg-white text-slate-900 active:bg-sky-50 disabled:opacity-60"
                  }`}
                >
                  {f.code}
                </button>
              );
            })}
          </div>
        </Section>
      </AppBody>
    </MobileApp>
  );
}
