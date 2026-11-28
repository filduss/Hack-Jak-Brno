"use client";
import { useEffect, useMemo, useState } from "react";
import { hashString, seededShuffle } from "../../engine/random";
import { AppBar, AppBody, ChatIcon, CheckIcon, MailIcon, MobileApp, PhoneIcon } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useAutoComplete } from "../_shared";
import { initialState, score, type Channel, type State } from "./score";
import { VARIANTS } from "./variants";

const OPTIONS: { id: Channel; label: string; helpLabel: string; icon: typeof PhoneIcon }[] = [
  { id: "phone", label: "Telefon", helpLabel: "naléhavé", icon: PhoneIcon },
  { id: "chat", label: "Chat", helpLabel: "pro celý tým", icon: ChatIcon },
  { id: "email", label: "E-mail", helpLabel: "formální", icon: MailIcon },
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
              <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
                <p className="text-base leading-snug font-medium text-slate-900">{s.text}</p>
                <div role="radiogroup" aria-label={s.text} className="mt-3 grid grid-cols-3 gap-2">
                  {OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = chosen === opt.id;
                    return (
                      <Highlight key={opt.id} active={helpActive && s.correct === opt.id && chosen !== opt.id} label={opt.helpLabel}>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={active}
                          disabled={disabled}
                          onClick={() => pick(s.id, opt.id)}
                          className={`flex min-h-11 w-full items-center justify-center gap-1 rounded-xl border-2 px-2 text-sm font-semibold active:opacity-80 ${
                            active
                              ? "border-sky-800 bg-sky-700 text-white"
                              : "border-slate-300 bg-slate-50 text-slate-800"
                          }`}
                        >
                          {active ? <CheckIcon className="size-4 shrink-0" /> : <Icon className="size-4 shrink-0" />}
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
