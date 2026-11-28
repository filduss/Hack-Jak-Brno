"use client";
import { useEffect, useState } from "react";
import { HelpOutline, NisWindow, Screen } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type State } from "./score";
import { VARIANTS } from "./variants";

const NUM = ["①", "②", "③", "④", "⑤"];

export default function Component({ variant, report, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const toggle = (id: string) => {
    if (disabled) return;
    setState((s) => ({ marked: s.marked.includes(id) ? s.marked.filter((m) => m !== id) : [...s.marked, id] }));
  };

  const wrongRows = new Set(v.sentences.filter((s) => s.wrong).map((s) => s.rowId));

  return (
    <Screen taskbar={false}>
      <NisWindow patient={v.patient} tabs={["Přehled", "Laboratoř", "Medikace"]} activeTab="Laboratoř">
        <div className="flex gap-4">
          <div className="w-[470px] shrink-0">
            <table className="w-full border-collapse text-[15px]">
              <thead>
                <tr className="border-b-2 border-slate-500 text-left">
                  <th className="py-1">Vyšetření</th>
                  <th>Hodnota</th>
                  <th>Jedn.</th>
                  <th>Norma</th>
                  <th>Příz.</th>
                </tr>
              </thead>
              <tbody>
                {v.rows.map((r) => (
                  <tr key={r.id} data-help-id={"row-" + r.id} className="border-b border-slate-300">
                    <td className="h-11">
                      {r.test}
                    </td>
                    <td className="font-semibold">{r.value}</td>
                    <td>{r.unit}</td>
                    <td>{r.range}</td>
                    <td className="font-bold">{r.flag}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="w-[430px]">
            <h3 className="mb-2 text-lg font-semibold text-slate-900">Asistent AI – shrnutí</h3>
            <ul className="space-y-2">
              {v.sentences.map((s, i) => {
                const marked = state.marked.includes(s.id);
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      aria-pressed={marked}
                      disabled={disabled}
                      onClick={() => toggle(s.id)}
                      className={`flex min-h-14 w-full items-center gap-2 rounded-lg border-2 px-3 py-1 text-left text-base ${
                        marked ? "border-4 border-red-700 bg-red-50" : "border-slate-400 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <span aria-hidden className="text-xl">
                        {NUM[i]}
                      </span>
                      <span className="flex-1">{s.text}</span>
                      {marked && <span className="rounded-md bg-red-700 px-2 py-0.5 text-sm font-semibold whitespace-nowrap text-white">nesouhlasí</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-sm text-slate-600">Vygenerováno AI. Může obsahovat chyby.</p>
          </div>
        </div>
      </NisWindow>
      {[...wrongRows].map((id) => (
        <HelpOutline key={id} active={helpActive} helpId={"row-" + id} label="Zkontrolujte" />
      ))}
    </Screen>
  );
}
