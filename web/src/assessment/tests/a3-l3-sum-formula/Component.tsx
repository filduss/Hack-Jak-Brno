"use client";
import { useEffect, useState } from "react";
import { Screen, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { fmt, initialState, resultOf, score, totalRow, type FormulaId, type State } from "./score";
import { VARIANTS } from "./variants";

export default function Component({ variant, report, complete, disabled }: TestComponentProps) {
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

  const chosen = v.formulas.find((f) => f.id === state.choice);
  const total = `B${totalRow(v)}`;

  return (
    <Screen>
      <Window title={`Tabulky – ${v.file}`}>
        <div className="flex h-full flex-col bg-white">
          <div className="flex gap-1 border-b border-slate-200 bg-slate-50 px-2 pt-1 text-sm">
            {["Soubor", "Domů", "Vložení", "Vzorce", "Data"].map((t) => (
              <span key={t} className={`rounded-t-md px-3 py-1 ${t === "Vzorce" ? "border border-b-0 border-slate-200 bg-white font-semibold" : "text-slate-600"}`}>
                {t}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 border-b border-slate-200 px-2 py-1 text-sm">
            <span className="w-24 rounded border border-slate-300 px-2 py-0.5 font-mono">{total}</span>
            <span className="text-slate-500 italic">fx</span>
            <span className="flex-1 rounded border border-slate-300 px-2 py-0.5 font-mono">{chosen?.code ?? " "}</span>
          </div>

          <div className="flex min-h-0 flex-1 gap-6 overflow-auto px-3 py-2">
            <table className="h-fit border-collapse text-[15px]" role="grid" aria-label={v.file}>
              <thead>
                <tr>
                  <th className="w-10 border border-slate-300 bg-slate-100" />
                  <th style={{ width: 230 }} className="h-8 border border-slate-300 bg-slate-100 text-sm font-semibold">
                    A
                  </th>
                  <th style={{ width: 140 }} className="h-8 border border-slate-300 bg-slate-100 text-sm font-semibold">
                    B
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-300 bg-slate-100 text-center text-sm text-slate-600">1</td>
                  <td className="border border-slate-300 px-2 py-0.5 font-semibold">{v.headers.A}</td>
                  <td className="border border-slate-300 px-2 py-0.5 font-semibold">{v.headers.B}</td>
                </tr>
                {v.rows.map((r, i) => (
                  <tr key={r.item}>
                    <td className="border border-slate-300 bg-slate-100 text-center text-sm text-slate-600">{i + 2}</td>
                    <td className="h-7 border border-slate-300 px-2">{r.item}</td>
                    <td className="h-7 border border-slate-300 px-2 text-right tabular-nums">{fmt(r.qty)}</td>
                  </tr>
                ))}
                <tr>
                  <td className="border border-slate-300 bg-slate-100 text-center text-sm text-slate-600">{totalRow(v)}</td>
                  <td className="h-8 border border-slate-300 px-2 font-semibold">Celkem</td>
                  <td className="h-8 border border-slate-300 p-0">
                    <div
                      aria-label={`Buňka ${total}`}
                      className="flex h-8 items-center justify-end px-2 font-semibold tabular-nums outline-2 -outline-offset-2 outline-sky-600"
                    >
                      {state.choice ? fmt(resultOf(state.choice, v)) : ""}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <fieldset className="h-fit w-[300px] shrink-0 rounded-xl border border-slate-300 bg-slate-50 p-3">
              <legend className="px-1 text-sm font-semibold text-slate-800">Vzorec do buňky {total}</legend>
              <div className="flex flex-col gap-2">
                {v.formulas.map((f) => {
                  const picked = state.choice === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={picked}
                      disabled={disabled || (!!state.choice && !picked)}
                      onClick={() => choose(f.id)}
                      className={`flex min-h-11 items-center rounded-lg border px-3 text-left font-mono text-base transition-colors ${
                        picked ? "border-sky-600 bg-sky-600 text-white" : "border-slate-300 bg-white text-slate-900 hover:bg-sky-50 disabled:opacity-60"
                      }`}
                    >
                      {f.code}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>
        </div>
      </Window>
    </Screen>
  );
}
