"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, IconButton, MobileApp } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, KIND_CS, nudge, score, type State } from "./score";
import { VARIANTS } from "./variants";

const TIER_LABEL = { 1: "1. nahoru", 2: "2.", 3: "3.", 4: "4. dolů" } as const;

export default function MobileComponent({ variant, report, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const cards = state.order.map((id) => v.cards.find((c) => c.id === id)!);

  return (
    <MobileApp>
      <AppBar title="Podklady pro poradu" subtitle={v.topic} />
      <AppBody padded>
        <div className="space-y-2.5">
          {cards.map((c, i) => (
            <Highlight key={c.id} active={helpActive} label={TIER_LABEL[c.tier]} badgeSide="right">
              <div className="flex items-center gap-2 rounded-2xl border border-slate-300 bg-white p-3 shadow-xs">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-baseline gap-1.5 text-sm font-bold text-slate-900">
                    <span className="text-slate-500">{i + 1}.</span>
                    <span className="leading-snug">{c.title}</span>
                  </div>
                  <span className="inline-block rounded-md border border-slate-400 bg-slate-100 px-2 py-0.5 text-xs font-bold tracking-wide text-slate-800 uppercase">{KIND_CS[c.kind]}</span>
                  <p className="text-xs text-slate-500">{c.source}</p>
                  <p className="text-sm leading-snug text-slate-800">{c.snippet}</p>
                </div>
                <div className="flex shrink-0 flex-col gap-1">
                  <IconButton
                    label={`Posunout ${c.title} výš`}
                    icon="Výš"
                    disabled={disabled || i === 0}
                    onClick={() => setState((s) => nudge(s, c.id, -1))}
                  />
                  <IconButton
                    label={`Posunout ${c.title} níž`}
                    icon="Níž"
                    disabled={disabled || i === cards.length - 1}
                    onClick={() => setState((s) => nudge(s, c.id, 1))}
                  />
                </div>
              </div>
            </Highlight>
          ))}
        </div>
      </AppBody>
    </MobileApp>
  );
}
