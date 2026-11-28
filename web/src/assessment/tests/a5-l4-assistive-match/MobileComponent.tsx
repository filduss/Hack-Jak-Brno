"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, BottomSheet, CheckRow, Chip, MobileApp, PlusIcon } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { assign, initialState, score, unassign, type State } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));
  const [pickingFor, setPickingFor] = useState<string | null>(null);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const toolOf = (id: string) => v.tools.find((t) => t.id === id)!;
  const activeProfile = v.profiles.find((p) => p.id === pickingFor) ?? null;
  const firstNeedy = v.profiles.find((p) => !(state.assigned[p.id] ?? []).some((t) => p.correct.includes(t)));

  return (
    <MobileApp>
      <AppBar title="Podpora kolegů" subtitle="Každému vyberte 1–2 nástroje" />
      <AppBody padded>
        <div className="space-y-3">
          {v.profiles.map((p) => {
            const picked = state.assigned[p.id] ?? [];
            return (
              <div key={p.id} className="rounded-2xl border border-slate-300 bg-white p-3.5 shadow-xs">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-bold text-white" aria-hidden>
                    {p.initials}
                  </span>
                  <span className="text-base font-semibold text-slate-900">{p.name}</span>
                </div>
                <p className="mt-2 text-base leading-snug text-slate-800 italic">„{p.need}“</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {picked.map((tid) => {
                    const tool = toolOf(tid);
                    return (
                      <Chip
                        key={tid}
                        label={`${tool.icon} ${tool.label}`}
                        disabled={disabled}
                        onRemove={() => setState((s) => unassign(s, p.id, tid))}
                      />
                    );
                  })}
                  <Highlight active={helpActive && firstNeedy?.id === p.id && pickingFor === null} label="Vybrat" badgeSide="right">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => setPickingFor(p.id)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-sky-700 bg-sky-50 px-3.5 text-sm font-semibold text-sky-900 active:bg-sky-100 disabled:opacity-40"
                    >
                      <PlusIcon className="size-4" />
                      <span>Přidat nástroj</span>
                    </button>
                  </Highlight>
                </div>
              </div>
            );
          })}
        </div>
      </AppBody>

      <BottomSheet
        open={activeProfile !== null}
        title={activeProfile ? `Nástroje pro: ${activeProfile.name}` : ""}
        onClose={() => setPickingFor(null)}
      >
        {activeProfile && (
          <div className="divide-y divide-slate-200">
            <p className="bg-slate-50 px-4 py-2 text-xs text-slate-600">
              Vyberte 1–2 nástroje (třetí nahradí nejstarší). „{activeProfile.need}“
            </p>
            {v.tools.map((t) => {
              const checked = (state.assigned[activeProfile.id] ?? []).includes(t.id);
              const isGood = activeProfile.correct.includes(t.id);
              return (
                <Highlight key={t.id} active={helpActive && isGood} label="Pomůže" badgeSide="right">
                  <CheckRow
                    label={`${t.icon} ${t.label}`}
                    checked={checked}
                    disabled={disabled}
                    onChange={(on) =>
                      setState((s) => (on ? assign(s, activeProfile.id, t.id) : unassign(s, activeProfile.id, t.id)))
                    }
                  />
                </Highlight>
              );
            })}
          </div>
        )}
      </BottomSheet>
    </MobileApp>
  );
}
