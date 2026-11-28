"use client";
import { useEffect, useState } from "react";
import { BrowserWindow, DragDropProvider, Draggable, DropZone, Highlight, Screen } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, KIND_CS, moveTo, nudge, score, type State } from "./score";
import { VARIANTS } from "./variants";

const TIER_LABEL = { 1: "1. nahoru", 2: "2.", 3: "3.", 4: "4. dolů" } as const;

export default function Component({ variant, report, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const cards = state.order.map((id) => v.cards.find((c) => c.id === id)!);

  return (
    <Screen>
      <BrowserWindow tabs={[{ id: "t", title: "Podklady pro poradu" }]} activeTabId="t" url="https://intranet.fnbrno.cz/porada">
        <DragDropProvider disabled={disabled} onDrop={(item, zone) => setState((s) => moveTo(s, item, zone))}>
          <div className="flex flex-col gap-1.5 px-5 py-1.5">
            <p className="text-sm font-semibold text-slate-700">Téma: {v.topic}</p>
            {cards.map((c, i) => (
              <Highlight key={c.id} active={helpActive} label={TIER_LABEL[c.tier]}>
                <DropZone id={c.id} data-help-id={"card-" + c.id}>
                  <div className="flex h-[82px] w-[820px] items-center gap-2 rounded-lg border-2 border-slate-500 bg-white pr-2">
                    <Draggable id={c.id} className="block min-w-0 flex-1" disabled={disabled}>
                      <div className="flex items-center gap-3 px-3.5 py-1">
                        <span className="w-6 text-base font-bold text-slate-500">{i + 1}.</span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="shrink-0 rounded-md border border-slate-400 bg-slate-100 px-2 py-0.5 text-xs font-bold tracking-wide text-slate-800 uppercase">{KIND_CS[c.kind]}</span>
                            <span className="truncate text-base font-semibold text-slate-900">{c.title}</span>
                          </span>
                          <span className="block truncate text-[13px] text-slate-600">{c.source}</span>
                          <span className="block truncate text-sm text-slate-700">{c.snippet}</span>
                        </span>
                      </div>
                    </Draggable>
                    <button type="button" aria-label="Posunout výš" disabled={disabled || i === 0} onClick={() => setState((s) => nudge(s, c.id, -1))} className="size-11 rounded border-2 border-slate-500 disabled:opacity-30">
                      ▲
                    </button>
                    <button type="button" aria-label="Posunout níž" disabled={disabled || i === cards.length - 1} onClick={() => setState((s) => nudge(s, c.id, 1))} className="size-11 rounded border-2 border-slate-500 disabled:opacity-30">
                      ▼
                    </button>
                  </div>
                </DropZone>
              </Highlight>
            ))}
          </div>
        </DragDropProvider>
      </BrowserWindow>
    </Screen>
  );
}
