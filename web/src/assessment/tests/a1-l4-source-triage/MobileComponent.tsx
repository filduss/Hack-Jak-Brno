"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, ArrowDownIcon, ArrowUpIcon, IconButton, MobileApp } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, nudge, score, type State } from "./score";
import { VARIANTS } from "./variants";

const TIER_LABEL = { 1: "nahoru", 2: "doprostřed", 3: "dolů" } as const;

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
                  <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <span>{i + 1}.</span>
                    <span aria-hidden>{c.icon}</span>
                    <span className="leading-snug">{c.title}</span>
                  </div>
                  <p className="text-xs text-slate-600">{c.source}</p>
                  <p className="text-sm leading-snug text-slate-800">{c.snippet}</p>
                </div>
                <div className="flex shrink-0 flex-col gap-1">
                  <IconButton
                    label={`Posunout ${c.title} výš`}
                    icon={<ArrowUpIcon />}
                    disabled={disabled || i === 0}
                    onClick={() => setState((s) => nudge(s, c.id, -1))}
                  />
                  <IconButton
                    label={`Posunout ${c.title} níž`}
                    icon={<ArrowDownIcon />}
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
