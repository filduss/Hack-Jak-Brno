"use client";
import { useEffect, useState } from "react";
import { Dialog, PcButton, Screen, SuccessFlash, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { ACCESS_OPTIONS, ChoiceGroup, PERM_OPTIONS } from "./ChoiceGroup";
import { initialState, score, type State } from "./score";
import { VARIANTS } from "./variants";

export default function Component({
  variant,
  report,
  complete,
  disabled,
}: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));

  useEffect(() => {
    report(score(state));
  }, [state, report]);

  const locked = disabled || state.shared;
  const set = (patch: Partial<State>) =>
    !locked && setState((s) => ({ ...s, ...patch }));

  const share = () => {
    if (locked) return;
    setState((s) => ({ ...s, open: false, shared: true }));
    complete();
  };

  return (
    <Screen wallpaper="hospital">
      <Window title={v.docTitle} x={60} y={30} width={840} height={500}>
        <div className="flex h-full flex-col">
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-300 bg-slate-50 px-4">
            <span className="text-sm text-slate-600">Uloženo</span>
            <PcButton
              primary
              disabled={locked}
              onClick={() => set({ open: true })}
            >
              Sdílet
            </PcButton>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto bg-slate-100 p-6">
            <article className="mx-auto max-w-xl rounded bg-white px-10 py-8 shadow-sm">
              <h1 className="text-xl font-semibold text-slate-900">
                {v.lines[0]}
              </h1>
              {v.lines.slice(1).map((l) => (
                <p key={l} className="mt-3 text-base text-slate-800">
                  {l}
                </p>
              ))}
            </article>
          </div>
        </div>
      </Window>

      <Dialog
        open={state.open}
        title="Sdílet dokument"
        width={560}
        onClose={() => set({ open: false })}
        footer={
          <>
            <PcButton disabled={locked} onClick={() => set({ open: false })}>
              Zrušit
            </PcButton>
            <PcButton primary disabled={locked} onClick={share}>
              Sdílet
            </PcButton>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="text-base font-semibold text-slate-900">Komu</span>
            <span className="inline-flex min-h-10 items-center rounded-lg bg-sky-100 px-3 text-base text-slate-900">
              {v.colleague}
            </span>
          </div>
          <ChoiceGroup
            legend="Co může pozvaný dělat"
            value={state.perm}
            options={PERM_OPTIONS}
            disabled={locked}
            onChange={(perm) => set({ perm: perm as State["perm"] })}
          />
          <ChoiceGroup
            legend="Kdo dokument otevře"
            value={state.access}
            options={ACCESS_OPTIONS}
            disabled={locked}
            onChange={(access) => set({ access: access as State["access"] })}
          />
        </div>
      </Dialog>
      <SuccessFlash show={state.shared} text="Dokument nasdílen" />
    </Screen>
  );
}
