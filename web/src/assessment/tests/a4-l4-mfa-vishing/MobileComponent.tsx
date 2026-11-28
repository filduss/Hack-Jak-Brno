"use client";
import { useEffect, useRef, useState } from "react";
import { AppBar, AppBody, CheckRow, MobileApp, Section } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, KIND, LABELS, score, toggle, type OptionId, type State } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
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
    <MobileApp>
      <AppBar title="Příchozí hovor a MFA" subtitle="Ověření přihlášení" />
      <AppBody>
        <div className="space-y-3 p-4">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5">
            <p className="text-sm font-semibold text-emerald-950">Volá: {v.caller} · 0:42</p>
            <p className="mt-1.5 rounded-xl bg-white p-2.5 text-sm leading-snug text-slate-900 italic">„{v.transcript}“</p>
            <p className="mt-1.5 text-xs text-slate-700">Hlas zní přesně jako {v.voiceLike}.</p>
          </div>

          <div className="rounded-2xl bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/8">
            <p className="text-base font-semibold text-slate-900">Schválit přihlášení?</p>
            <p className="text-sm text-slate-700">Místo: {v.location}</p>
            <p className="text-xs text-slate-600">Zařízení: Windows · před 5 s</p>
            {approved || denied ? (
              <p className="mt-2.5 text-base font-bold text-slate-900">{approved ? "Schváleno" : "Odmítnuto"}</p>
            ) : (
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => set("approve", true)}
                  className="min-h-11 flex-1 rounded-xl border-2 border-red-800 bg-white text-sm font-semibold text-red-900 active:bg-red-50"
                >
                  Schválit
                </button>
                <Highlight active={helpActive} label="ano" className="flex-1" badgeSide="right">
                  <button
                    type="button"
                    data-help-id="phone-deny"
                    disabled={disabled}
                    onClick={() => set("deny", true)}
                    className="min-h-11 w-full rounded-xl border-2 border-slate-700 bg-slate-100 text-sm font-semibold text-slate-900 active:bg-slate-200"
                  >
                    Odmítnout
                  </button>
                </Highlight>
              </div>
            )}
          </div>
        </div>

        <Section title="Co uděláte?">
          {v.optionOrder.map((id) => {
            const lab = helpLabel(id);
            const checked = state.ticked.includes(id);
            return (
              <Highlight key={id} active={helpActive && !!lab} label={lab} badgeSide="right">
                <CheckRow label={LABELS[id]} checked={checked} disabled={disabled} onChange={(on) => set(id, on)} />
              </Highlight>
            );
          })}
        </Section>
      </AppBody>
    </MobileApp>
  );
}
