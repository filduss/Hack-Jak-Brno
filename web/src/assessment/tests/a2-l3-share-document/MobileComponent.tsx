"use client";
import { useEffect, useState } from "react";
import {
  AppBar,
  AppBody,
  BottomBar,
  ListRow,
  MobileApp,
  PrimaryButton,
  Section,
  Toast,
} from "../../mock-mobile";
import type { TestComponentProps } from "../../test-types";
import { ACCESS_OPTIONS, ChoiceGroup, PERM_OPTIONS } from "./ChoiceGroup";
import { initialState, score, type State } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({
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

  if (!state.open) {
    return (
      <MobileApp>
        <AppBar
          title="Dokumenty"
          subtitle={v.docTitle}
          actions={
            <button
              type="button"

              disabled={locked}
              onClick={() => set({ open: true })}
              className="min-h-11 rounded-xl bg-sky-700 px-3.5 text-sm font-semibold text-white active:bg-sky-800 disabled:opacity-40"
            >
              Sdílet
            </button>
          }
        />
        <AppBody padded>
          <article className="rounded-2xl bg-white px-5 py-5 ring-1 ring-slate-900/6">
            <h1 className="text-lg font-semibold text-slate-900">
              {v.lines[0]}
            </h1>
            {v.lines.slice(1).map((l) => (
              <p key={l} className="mt-2.5 text-base text-slate-800">
                {l}
              </p>
            ))}
          </article>
        </AppBody>
        <Toast show={state.shared} text="Dokument nasdílen" />
      </MobileApp>
    );
  }

  return (
    <MobileApp>
      <AppBar
        title="Sdílet dokument"
        subtitle={v.docTitle}
        onBack={() => set({ open: false })}
      />
      <AppBody>
        <Section title="Komu">
          <ListRow title={v.colleague} />
        </Section>
        <div className="mx-3 mt-4 flex flex-col gap-4">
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
      </AppBody>
      <BottomBar>
        <PrimaryButton disabled={locked} onClick={share}>
          Sdílet
        </PrimaryButton>
      </BottomBar>
    </MobileApp>
  );
}
