"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, BottomBar, CheckRow, MobileApp, PrimaryButton, Section, Toast } from "../../mock-mobile";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, send, togglePick, type State } from "./score";
import { ORDER, VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, complete, disabled }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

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
            <CheckRow key={f.id} label={f.text} checked={state.picked.includes(f.id)} disabled={locked} onChange={() => setState((s) => togglePick(s, f.id))} />
          ))}
        </Section>
      </AppBody>
      <BottomBar>
        <PrimaryButton
          disabled={locked || state.picked.length === 0}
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
