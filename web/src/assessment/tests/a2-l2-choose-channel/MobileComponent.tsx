"use client";
import { useEffect, useMemo, useState } from "react";
import { hashString, seededShuffle } from "../../engine/random";
import { AppBar, AppBody, MobileApp } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useAutoComplete } from "../_shared";
import { initialState, score, type Channel, type State } from "./score";
import { VARIANTS } from "./variants";

const OPTIONS: { id: Channel; label: string; helpLabel: string }[] = [
  { id: "phone", label: "Telefon", helpLabel: "naléhavé" },
  { id: "chat", label: "Chat", helpLabel: "pro celý tým" },
  { id: "email", label: "E-mail", helpLabel: "formální" },
];

export default function MobileComponent({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));
  const cards = useMemo(() => seededShuffle(v.situations, hashString("A2-L2" + variant)), [v, variant]);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const allPlaced = v.situations.every((s) => state.placement[s.id] !== null);
  useAutoComplete(allPlaced && !disabled, [state.placement], complete);

  const pick = (sid: string, ch: Channel) => {
    if (disabled) return;
    setState((s) => ({
      placement: { ...s.placement, [sid]: ch },
      changes: s.changes + 1,
    }));
  };

  return (
    <MobileApp>
      <AppBar title="Volba kanálu" subtitle="Kam každou zprávu sdělíte?" />
      <AppBody padded>
        <div className="space-y-3">
          {cards.map((s) => {
            const chosen = state.placement[s.id];
            return (
              <div key={s.id} className="rounded-2xl bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/6">
                <p className="text-base leading-snug font-medium text-slate-900">{s.text}</p>
                <div role="radiogroup" aria-label={s.text} className="mt-3 grid grid-cols-3 gap-2">
                  {OPTIONS.map((opt) => {
                    const active = chosen === opt.id;
                    return (
                      <Highlight key={opt.id} active={helpActive && s.correct === opt.id && chosen !== opt.id} label={opt.helpLabel}>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={active}
                          disabled={disabled}
                          onClick={() => pick(s.id, opt.id)}
                          className={`flex min-h-11 w-full items-center justify-center rounded-xl border px-2 text-sm font-semibold transition-all duration-150 active:scale-[0.97] ${
                            active
                              ? "border-sky-600 bg-sky-600 text-white shadow-xs"
                              : "border-slate-300 bg-slate-50 text-slate-800"
                          }`}
                        >
                          <span>{opt.label}</span>
                        </button>
                      </Highlight>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </AppBody>
    </MobileApp>
  );
}
