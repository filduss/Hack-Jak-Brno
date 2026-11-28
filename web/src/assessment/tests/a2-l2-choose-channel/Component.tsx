"use client";
import { useEffect, useMemo, useState } from "react";
import { hashString, seededShuffle } from "../../engine/random";
import { DragDropProvider, Draggable, DropZone, Highlight, Screen, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useAutoComplete } from "../_shared";
import { initialState, place, score, type Channel, type State } from "./score";
import { CHANNELS, VARIANTS } from "./variants";

export default function Component({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));

  const cards = useMemo(() => seededShuffle(v.situations, hashString("A2-L2" + variant)), [v, variant]);
  const channels = useMemo(() => seededShuffle(CHANNELS, hashString("A2-L2-ch" + variant)), [variant]);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const allPlaced = v.situations.every((s) => state.placement[s.id] !== null);
  useAutoComplete(allPlaced && !disabled, [state.placement], complete);

  const doPlace = (sid: string, ch: string) => {
    if (disabled) return;
    setState((s) => place(s, sid, ch as Channel));
  };

  const card = (id: string, text: string, compact = false) => (
    <Draggable id={id} data-help-id={"sit-" + v.situations.find((x) => x.id === id)!.correct} className="block">
      <div className={`rounded-lg border-2 border-slate-500 bg-white shadow-sm ${compact ? "px-2.5 py-1.5 text-sm" : "w-full p-3 text-base"}`}>
        {text}
      </div>
    </Draggable>
  );

  return (
    <Screen>
      <Window title="Rozdělení zpráv" icon="💬" x={20} y={18} width={920} height={515}>
        <DragDropProvider disabled={disabled} onDrop={doPlace}>
          <div className="flex h-full gap-6 p-4">
            <div className="flex min-w-0 flex-1 flex-col">
              <h3 className="mb-3 text-lg font-semibold text-slate-900">Kam to pošlete?</h3>
              <div className="flex flex-col gap-3">
                {cards
                  .filter((s) => state.placement[s.id] === null)
                  .map((s) => (
                    <div key={s.id} className="min-h-[96px]">
                      {card(s.id, s.text)}
                    </div>
                  ))}
              </div>
            </div>
            <div className="flex w-[390px] shrink-0 flex-col gap-3">
              {channels.map((ch) => {
                const placed = v.situations.find((s) => state.placement[s.id] === ch.id);
                return (
                  <Highlight key={ch.id} active={helpActive} label={ch.helpLabel}>
                    <DropZone id={ch.id} data-help-id={"ch-" + ch.id}>
                      <div className="h-[132px] w-full rounded-lg border-2 border-dashed border-slate-600 bg-slate-50 p-3">
                        <p className="text-lg font-semibold text-slate-900">{ch.label}</p>
                        {placed && <div className="mt-1.5">{card(placed.id, placed.text, true)}</div>}
                      </div>
                    </DropZone>
                  </Highlight>
                );
              })}
            </div>
          </div>
        </DragDropProvider>
      </Window>
    </Screen>
  );
}
