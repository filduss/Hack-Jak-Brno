"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, BottomBar, CheckRow, MobileApp, PrimaryButton, Section, Toast } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, score, send, setUrgency, togglePick, URGENCY_CS, type State, type Urgency } from "./score";
import { ORDER, VARIANTS } from "./variants";

const URGENCIES: Urgency[] = ["high", "normal", "low"];

export default function MobileComponent({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useRetryUnlock(attempt, () => setState((s) => ({ ...s, sent: false })));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const locked = disabled || state.sent;
  const facts = ORDER[variant].map((id) => v.facts.find((f) => f.id === id)!);

  return (
    <MobileApp>
      <AppBar title="Nový požadavek na IT" subtitle={v.subject} />
      <AppBody>
        <Section title={`Co víte o problému (${v.colleague})`}>
          {facts.map((f) => (
            <Highlight key={f.id} active={helpActive && f.kind === "needed"} label="patří" className="block">
              <CheckRow label={f.text} checked={state.picked.includes(f.id)} disabled={locked} onChange={() => setState((s) => togglePick(s, f.id))} />
            </Highlight>
          ))}
        </Section>
        <Section title="Naléhavost">
          {URGENCIES.map((u) => (
            <button
              key={u}
              type="button"
              role="radio"
              aria-checked={state.urgency === u}
              disabled={locked}
              onClick={() => setState((s) => setUrgency(s, u))}
              className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left active:bg-slate-50"
            >
              <span aria-hidden className={`size-5 shrink-0 rounded-full border-2 ${state.urgency === u ? "border-sky-600 bg-sky-600" : "border-slate-400"}`} />
              <span className="min-w-0 flex-1">
                <span className="block text-base font-medium text-slate-900">{URGENCY_CS[u].label}</span>
                <span className="block text-sm text-slate-500">{URGENCY_CS[u].note}</span>
              </span>
            </button>
          ))}
        </Section>
      </AppBody>
      <BottomBar>
        <PrimaryButton
          disabled={locked || state.picked.length === 0 || !state.urgency}
          onClick={() => {
            if (locked) return;
            setState(send);
            complete();
          }}
        >
          Odeslat požadavek
        </PrimaryButton>
      </BottomBar>
      <Toast show={state.sent} text="Odesláno" />
    </MobileApp>
  );
}
