"use client";
import { useEffect, useMemo, useState } from "react";
import { hashString, seededShuffle } from "../../engine/random";
import { DragDropProvider, Draggable, DropZone, HelpPointer, Highlight, NisWindow, Screen } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useAutoComplete } from "../_shared";
import { initialState, place, score, type State } from "./score";
import { getVariant } from "./variants";

export default function Component({ variant, role, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = getVariant(variant, role);
  const [state, setState] = useState<State>(() => initialState(v));

  // Clipboard order: seeded shuffle, rotated if the first card would be n1.
  const order = useMemo(() => {
    const o = seededShuffle(v.snippets, hashString("A3-L2" + variant + v.skin));
    return o[0].id === "n1" ? [...o.slice(1), o[0]] : o;
  }, [v, variant]);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const allPlaced = v.snippets.every((s) => state.placement[s.id] !== null);
  useAutoComplete(allPlaced && !disabled, [state.placement], complete);

  const firstWrong = order.find((s) => state.placement[s.id] !== s.field);

  const chip = (id: string, text: string) => (
    <Draggable id={id} data-help-id={"snip-" + id} className="block">
      <div className="w-[330px] rounded-lg border-2 border-slate-500 bg-white p-2 text-[15px] shadow-sm">{text}</div>
    </Draggable>
  );

  return (
    <Screen>
      <NisWindow tabs={["Předání služby"]} activeTab="Předání služby">
        <DragDropProvider disabled={disabled} onDrop={(sid, fid) => !disabled && setState((s) => place(s, sid, fid))}>
          <div className="relative h-[420px]">
            <div className="absolute top-0 left-[30px] w-[360px]">
              <h3 className="mb-2 font-semibold">Schránka – poznámky</h3>
              <div className="flex flex-col gap-2">
                {order.filter((s) => state.placement[s.id] === null).map((s) => (
                  <div key={s.id}>{chip(s.id, s.text)}</div>
                ))}
              </div>
            </div>
            <div className="absolute top-0 left-[420px] w-[500px]">
              <h3 className="mb-2 font-semibold">{v.formTitle}</h3>
              <div className="flex flex-col gap-2">
                {v.fields.map((f) => {
                  const placed = v.snippets.find((s) => state.placement[s.id] === f.id);
                  return (
                    <div key={f.id}>
                      <div className="text-sm font-semibold">
                        {f.label} <Highlight active={helpActive} label="nápověda" className="inline-block"><span className="font-normal text-slate-600">„{f.hint}“</span></Highlight>
                      </div>
                      <DropZone id={f.id} data-help-id={"field-" + f.id}>
                        <div className="flex h-[70px] items-center rounded-lg border-2 border-dashed border-slate-600 bg-white px-2">
                          {placed ? chip(placed.id, placed.text) : <span className="text-sm text-slate-500">(sem přetáhněte)</span>}
                        </div>
                      </DropZone>
                    </div>
                  );
                })}
              </div>
            </div>
            <HelpPointer active={helpActive && !!firstWrong} fromHelpId={"snip-" + (firstWrong?.id ?? "")} toHelpId={"field-" + (firstWrong?.field ?? "")} label="Sem" />
          </div>
        </DragDropProvider>
      </NisWindow>
    </Screen>
  );
}
