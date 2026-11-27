"use client";
import { useEffect, useState } from "react";
import { DragDropProvider, Draggable, DropZone, HelpPointer, Highlight, Screen } from "../../mock-os";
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
    <Screen taskbar={false}>
      <DragDropProvider disabled={disabled} onDrop={doAssign}>
        <div className="absolute top-5 left-4 flex gap-3">
          {v.profiles.map((p) => (
            <div key={p.id} className={`h-[300px] w-[290px] rounded-xl border-2 border-slate-500 bg-white p-3 ${shaking === p.id ? "shake" : ""}`}>
              <div className="flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-full bg-slate-700 text-lg font-bold text-white" aria-hidden>
                  {p.initials}
                </span>
                <span className="text-base font-semibold">{p.name}</span>
              </div>
              <Highlight active={helpActive} label="potřeba" className="mt-3">
                <p className="text-[15px] italic">„{p.need}“</p>
              </Highlight>
              <DropZone id={p.id} data-help-id={"profile-" + p.id}>
                <div className="mt-3 min-h-[120px] rounded-lg border-2 border-dashed border-slate-600 p-2">
                  <p className="text-xs font-semibold text-slate-600">Nástroje (max. 2)</p>
                  <ul className="mt-1 space-y-1">
                    {(state.assigned[p.id] ?? []).map((tid) => (
                      <li key={tid} className="flex items-center gap-1 rounded bg-sky-100 px-2 text-sm">
                        <span aria-hidden>{toolLabel(tid).icon}</span>
                        <span className="flex-1 py-1">{toolLabel(tid).label}</span>
                        <button
                          type="button"
                          aria-label={`Odebrat ${toolLabel(tid).label}`}
                          disabled={disabled}
                          onClick={(e) => {
                            e.stopPropagation();
                            setState((s) => unassign(s, p.id, tid));
                          }}
                          className="size-9 rounded hover:bg-sky-300"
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
        <div className="absolute top-[355px] left-4 grid w-[928px] grid-cols-4 gap-2">
          {v.tools.map((t) => (
            <Draggable key={t.id} id={"tool:" + t.id} data-help-id={"tool-" + t.id} className="block">
              <div className="flex h-[80px] items-center gap-2 rounded-lg border-2 border-slate-500 bg-white px-3 text-[15px]">
                <span aria-hidden className="text-2xl">
                  {t.icon}
                </span>
                <span>{t.label}</span>
              </div>
            </Draggable>
          ))}
        </div>
        <HelpPointer active={helpActive && !!needy} fromHelpId={"tool-" + (needy?.correct[0] ?? "")} toHelpId={"profile-" + (needy?.id ?? "")} label="Sem" />
      </DragDropProvider>
    </Screen>
  );
}
