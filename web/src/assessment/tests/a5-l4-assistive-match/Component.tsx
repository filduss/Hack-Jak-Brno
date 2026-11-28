"use client";
import { useEffect, useState } from "react";
import { DragDropProvider, Draggable, DropZone, HelpPointer, Highlight, Screen, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { assign, initialState, score, unassign, type State } from "./score";
import { VARIANTS } from "./variants";

export default function Component({ variant, report, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));
  const [shaking, setShaking] = useState<string | null>(null);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const doAssign = (item: string, zone: string) => {
    if (disabled) return;
    const tid = item.replace(/^tool:/, "");
    if ((state.assigned[zone] ?? []).length >= 2 && !(state.assigned[zone] ?? []).includes(tid)) {
      setShaking(zone);
      window.setTimeout(() => setShaking(null), 300);
    }
    setState((s) => assign(s, zone, tid));
  };

  // Help: the first profile without a correct tool, pointing at its first correct tool.
  const needy = v.profiles.find((p) => !(state.assigned[p.id] ?? []).some((t) => p.correct.includes(t)));
  const toolLabel = (id: string) => v.tools.find((t) => t.id === id)!;

  return (
    <Screen>
      <Window title="Pracovní pomůcky a podpora" icon="🛠" x={16} y={14} width={928} height={526}>
        <DragDropProvider disabled={disabled} onDrop={doAssign}>
          <div className="flex h-full flex-col justify-between p-3">
            <div className="grid grid-cols-3 gap-3">
              {v.profiles.map((p) => (
                <div key={p.id} className={`flex h-[272px] flex-col rounded-xl border-2 border-slate-400 bg-slate-50 p-3 ${shaking === p.id ? "shake" : ""}`}>
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-slate-700 text-base font-bold text-white" aria-hidden>
                      {p.initials}
                    </span>
                    <span className="text-base font-semibold text-slate-900">{p.name}</span>
                  </div>
                  <Highlight active={helpActive} label="potřeba" className="mt-2">
                    <p className="text-[15px] leading-snug italic">„{p.need}“</p>
                  </Highlight>
                  <DropZone id={p.id} data-help-id={"profile-" + p.id} className="mt-auto">
                    <div className="min-h-[118px] rounded-lg border-2 border-dashed border-slate-500 bg-white p-2">
                      <p className="text-[13px] font-semibold text-slate-600">Nástroje (max. 2)</p>
                      <ul className="mt-1 space-y-1">
                        {(state.assigned[p.id] ?? []).map((tid) => (
                          <li key={tid} className="flex items-center gap-1 rounded bg-sky-100 pl-2 text-sm">
                            <span aria-hidden>{toolLabel(tid).icon}</span>
                            <span className="flex-1 py-1 leading-tight">{toolLabel(tid).label}</span>
                            <button
                              type="button"
                              aria-label={`Odebrat ${toolLabel(tid).label}`}
                              disabled={disabled}
                              onClick={(e) => {
                                e.stopPropagation();
                                setState((s) => unassign(s, p.id, tid));
                              }}
                              className="size-10 shrink-0 rounded hover:bg-sky-300"
                            >
                              ×
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </DropZone>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {v.tools.map((t) => (
                <Draggable key={t.id} id={"tool:" + t.id} data-help-id={"tool-" + t.id} className="block">
                  <div className="flex h-[74px] items-center gap-2 rounded-lg border-2 border-slate-500 bg-white px-2.5 text-[15px]">
                    <span aria-hidden className="text-2xl">
                      {t.icon}
                    </span>
                    <span className="leading-snug">{t.label}</span>
                  </div>
                </Draggable>
              ))}
            </div>
          </div>
          <HelpPointer active={helpActive && !!needy} fromHelpId={"tool-" + (needy?.correct[0] ?? "")} toHelpId={"profile-" + (needy?.id ?? "")} label="Sem" />
        </DragDropProvider>
      </Window>
    </Screen>
  );
}
