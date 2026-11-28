"use client";
import { useEffect, useState } from "react";
import { Highlight, PcButton, Screen, SuccessFlash, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, score, send, setUrgency, togglePick, URGENCY_CS, type State, type Urgency } from "./score";
import { ORDER, VARIANTS } from "./variants";

const URGENCIES: Urgency[] = ["high", "normal", "low"];

export default function Component({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useRetryUnlock(attempt, () => setState((s) => ({ ...s, sent: false })));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const locked = disabled || state.sent;
  const facts = ORDER[variant].map((id) => v.facts.find((f) => f.id === id)!);
  const picked = facts.filter((f) => state.picked.includes(f.id));

  const doSend = () => {
    if (locked) return;
    setState(send);
    complete();
  };

  return (
    <Screen>
      <Window title="Helpdesk IT – Nový požadavek">
        <div className="flex h-full">
          <div className="w-[470px] shrink-0 overflow-auto border-r border-slate-200 p-3">
            <h3 className="font-semibold text-slate-900">Co víte o problému ({v.colleague})</h3>
            <p className="mb-2 text-sm text-slate-600">Zaškrtněte, co do požadavku patří.</p>
            <div className="space-y-1.5">
              {facts.map((f) => {
                const on = state.picked.includes(f.id);
                return (
                  <Highlight key={f.id} active={helpActive && f.kind === "needed"} label="patří" className="block">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      disabled={locked}
                      onClick={() => setState((s) => togglePick(s, f.id))}
                      className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg border-2 px-2.5 py-1 text-left text-[15px] leading-snug ${
                        on ? "border-sky-600 bg-sky-50" : "border-slate-300 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`flex size-5 shrink-0 items-center justify-center rounded border text-xs font-bold ${
                          on ? "border-sky-600 bg-sky-600 text-white" : "border-slate-400 text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                      <span>{f.text}</span>
                    </button>
                  </Highlight>
                );
              })}
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col p-3">
            <p className="text-sm text-slate-600">Předmět</p>
            <p className="mb-2 rounded border border-slate-300 bg-slate-50 px-2 py-1 text-[15px]">{v.subject}</p>
            <p className="text-sm text-slate-600">Popis problému</p>
            <ul className="mb-2 min-h-[118px] flex-1 list-disc space-y-0.5 overflow-auto rounded border border-slate-300 bg-white py-1.5 pr-2 pl-7 text-[14px]">
              {picked.length ? picked.map((f) => <li key={f.id}>{f.text}</li>) : <li className="list-none text-slate-500">(zatím nic)</li>}
            </ul>
            <fieldset>
              <legend className="text-sm text-slate-600">Naléhavost</legend>
              <Highlight active={helpActive} label="podle popisu" className="block">
                <div className="space-y-1" role="radiogroup">
                  {URGENCIES.map((u) => (
                    <button
                      key={u}
                      type="button"
                      role="radio"
                      aria-checked={state.urgency === u}
                      disabled={locked}
                      onClick={() => setState((s) => setUrgency(s, u))}
                      className={`flex min-h-10 w-full items-center gap-2 rounded-lg border-2 px-2.5 text-left text-sm ${
                        state.urgency === u ? "border-sky-600 bg-sky-50" : "border-slate-300 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <span aria-hidden className={`size-3.5 shrink-0 rounded-full border-2 ${state.urgency === u ? "border-sky-600 bg-sky-600" : "border-slate-400"}`} />
                      <span>
                        <strong>{URGENCY_CS[u].label}</strong> – {URGENCY_CS[u].note}
                      </span>
                    </button>
                  ))}
                </div>
              </Highlight>
            </fieldset>
            <div className="mt-2 flex justify-end">
              <PcButton primary disabled={locked || picked.length === 0 || !state.urgency} onClick={doSend}>
                Odeslat požadavek
              </PcButton>
            </div>
          </div>
        </div>
      </Window>
      <SuccessFlash show={state.sent} text="Odesláno" />
    </Screen>
  );
}
