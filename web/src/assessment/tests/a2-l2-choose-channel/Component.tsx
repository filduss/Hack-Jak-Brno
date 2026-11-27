"use client";
import { useEffect, useMemo, useState } from "react";
import { hashString, seededShuffle } from "../../engine/random";
import { DragDropProvider, Draggable, DropZone, Highlight, Screen } from "../../mock-os";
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
      <div className={`rounded-lg border-2 border-slate-500 bg-white shadow-sm ${compact ? "px-2 py-1 text-sm" : "w-[440px] p-3 text-base"}`}>{text}</div>
    </Draggable>
  );

  return (
    <Screen taskbar={false}>
      <DragDropProvider disabled={disabled} onDrop={doPlace}>
        <h3 className="absolute top-4 left-10 text-xl font-semibold">Kam to pošlete?</h3>
        <div className="absolute top-14 left-10 flex flex-col gap-3">
          {cards.filter((s) => state.placement[s.id] === null).map((s) => (
            <div key={s.id} className="min-h-[110px]">
              {card(s.id, s.text)}
            </div>
          ))}
        </div>
        <div className="absolute top-14 left-[560px] flex flex-col gap-3">
          {channels.map((ch) => {
            const placed = v.situations.find((s) => state.placement[s.id] === ch.id);
            return (
              <Highlight key={ch.id} active={helpActive} label={ch.helpLabel}>
                <DropZone id={ch.id} data-help-id={"ch-" + ch.id}>
                  <div className="h-[140px] w-[360px] rounded-lg border-2 border-dashed border-slate-600 bg-white/80 p-3">
                    <p className="text-lg font-semibold">{ch.label}</p>
                    {placed && <div className="mt-1">{card(placed.id, placed.text, true)}</div>}
                  </div>
                </DropZone>
              </Highlight>
            );
          })}
        </div>
      </DragDropProvider>
    </Screen>
  );
}
