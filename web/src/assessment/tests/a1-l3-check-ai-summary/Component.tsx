"use client";
import { useEffect, useState } from "react";
import { HelpOutline, NisWindow, Screen } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type State } from "./score";
import { VARIANTS } from "./variants";

// The summary sits in a separate "Asistent AI" side panel (own header, AI badge, a request bubble and an
// answer bubble) so nobody can mistake it for part of the lab record. Hand-test finding 2026-11-28.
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
        <div className="flex h-full gap-4">
          <div className="w-[430px] shrink-0">
            <h3 className="mb-1.5 text-base font-semibold text-slate-900">Laboratorní výsledky</h3>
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
                    <td className="h-11">{r.test}</td>
                    <td className="font-semibold">{r.value}</td>
                    <td>{r.unit}</td>
                    <td>{r.range}</td>
                    <td className="font-bold">{r.flag}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <aside aria-label="Asistent AI" className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border-2 border-violet-300 bg-violet-50/60">
            <div className="flex items-center gap-2 border-b border-violet-200 bg-violet-100/80 px-3 py-1.5">
              <span aria-hidden className="text-lg text-violet-700">✦</span>
              <span className="font-semibold text-violet-950">Asistent AI</span>
              <span className="ml-auto rounded-md bg-violet-700 px-2 py-0.5 text-xs font-bold tracking-wider text-white">AI</span>
            </div>
            <p className="border-b border-violet-200 bg-white/70 px-3 py-1.5 text-[13px] leading-snug text-violet-950">
              Tento text napsala <strong>umělá inteligence (AI)</strong>, ne člověk. Může obsahovat nepravdy.
            </p>
            <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-auto p-2.5">
              <div className="self-end rounded-2xl rounded-br-sm bg-slate-700 px-3 py-1 text-sm text-white">
                Shrň laboratorní výsledky tohoto pacienta.
              </div>
              <ul className="space-y-1.5 rounded-2xl rounded-bl-sm border border-violet-200 bg-white p-1.5">
                {v.sentences.map((s) => {
                  const marked = state.marked.includes(s.id);
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        aria-pressed={marked}
                        disabled={disabled}
                        onClick={() => toggle(s.id)}
                        className={`flex min-h-12 w-full items-center gap-2 rounded-lg border-2 px-2.5 py-1 text-left text-[15px] leading-snug ${
                          marked ? "border-red-700 bg-red-50" : "border-transparent hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <span className="flex-1">{s.text}</span>
                        {marked && <span className="rounded-md bg-red-700 px-2 py-0.5 text-sm font-semibold whitespace-nowrap text-white">nesouhlasí</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        </div>
      </NisWindow>
      {[...wrongRows].map((id) => (
        <HelpOutline key={id} active={helpActive} helpId={"row-" + id} label="Zkontrolujte" />
      ))}
    </Screen>
  );
}
