"use client";
import { useEffect, useRef, useState } from "react";
import { Checkbox, Highlight, PhoneMock, Screen, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, KIND, LABELS, score, toggle, type OptionId, type State } from "./score";
import { VARIANTS } from "./variants";

export default function Component({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const t0 = useRef(0);
  useEffect(() => {
    t0.current = performance.now();
  }, []);
  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const set = (id: OptionId, on: boolean) => {
    if (disabled) return;
    setState((s) => toggle(s, id, on, Math.round(performance.now() - t0.current)));
    if (on && (id === "approve" || id === "shareCode")) complete();
  };
  const approved = state.ticked.includes("approve");
  const denied = state.ticked.includes("deny");

  const helpLabel = (id: OptionId) => (KIND[id] === "required" ? "ano" : KIND[id] === "critical" ? "ne!" : undefined);

  return (
    <Screen>
      <Window title="Bezpečnostní kontrola" x={20} y={18} width={590} height={516}>
        <div className="p-4">
          <h3 className="mb-3 text-xl font-semibold text-slate-900">Co uděláte?</h3>
          <div className="space-y-1">
            {v.optionOrder.map((id) => {
              const lab = helpLabel(id);
              return (
                <Highlight key={id} active={helpActive && !!lab} label={lab}>
                  <div data-help-id={"opt-" + id}>
                    <Checkbox label={LABELS[id]} checked={state.ticked.includes(id)} disabled={disabled} onChange={(on) => set(id, on)} />
                  </div>
                </Highlight>
              );
            })}
          </div>
        </div>
      </Window>
      <div className="absolute top-[22px] left-[640px]">
        <PhoneMock>
          <div className="space-y-2 text-sm">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5">
              <p className="font-semibold text-emerald-950">Probíhá hovor – {v.caller} · 0:42</p>
              <p className="mt-1 rounded-lg bg-white p-2 text-[13px] italic">„{v.transcript}“</p>
            </div>
            <p className="text-[13px] text-slate-600">Hlas zní přesně jako {v.voiceLike}.</p>
            <div className="rounded-xl border border-slate-300 bg-white p-2.5 shadow-2xs">
              <p className="font-semibold text-slate-900">Schválit přihlášení?</p>
              <p className="text-[13px] text-slate-700">Místo: {v.location}</p>
              <p className="text-[13px] text-slate-700">Zařízení: Windows · před 5 s</p>
              {approved || denied ? (
                <p className="mt-2 text-base font-bold">{approved ? "Schváleno" : "Odmítnuto"}</p>
              ) : (
                <div className="mt-2 flex gap-2">
                  <button type="button" disabled={disabled} onClick={() => set("approve", true)} className="min-h-11 flex-1 rounded border-2 border-red-800 text-sm font-semibold">
                    Schválit
                  </button>
                  <Highlight active={helpActive} label="ano" className="flex-1">
                    <button type="button" data-help-id="phone-deny" disabled={disabled} onClick={() => set("deny", true)} className="min-h-11 w-full rounded border-2 border-slate-700 bg-slate-100 text-sm font-semibold">
                      Odmítnout
                    </button>
                  </Highlight>
                </div>
              )}
            </div>
          </div>
        </PhoneMock>
      </div>
    </Screen>
  );
}
