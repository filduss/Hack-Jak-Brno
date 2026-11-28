"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, BottomBar, IconButton, ListRow, MobileApp, PrimaryButton, Section, SelectRow, SwitchRow, TrashIcon } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, keyedItems, score, type State } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));

  useRetryUnlock(attempt, () => setState((s) => ({ ...s, saved: false, cancelled: false })));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const locked = disabled || state.saved || state.cancelled;
  const set = (patch: Partial<State>) => !locked && setState((s) => ({ ...s, ...patch }));
  const unsafe = new Set(keyedItems(state, v).filter((i) => !i.safe).map((i) => i.key));

  const save = () => {
    if (locked) return;
    setState((s) => ({ ...s, saved: true }));
    complete();
  };
  const cancel = () => {
    if (locked) return;
    setState((s) => ({ ...s, cancelled: true }));
    complete();
  };

  return (
    <MobileApp>
      <AppBar
        title="Upravit schůzku"
        subtitle={v.title}
        actions={
          <button
            type="button"
            disabled={locked}
            onClick={cancel}
            className="min-h-11 rounded-lg px-3 text-sm font-semibold text-slate-700 active:bg-slate-100 disabled:opacity-40"
          >
            Zrušit
          </button>
        }
      />

      <AppBody>
        <Section title="Přístup">
          <Highlight active={helpActive && unsafe.has("link")} label="Změnit" badgeSide="right">
            <SelectRow
              label="Přístup přes odkaz"
              value={state.link}
              disabled={locked}
              options={[
                { value: "anyone", label: "Kdokoli s odkazem" },
                { value: "invited", label: "Pouze pozvaní" },
              ]}
              onChange={(link) => set({ link: link as State["link"] })}
            />
          </Highlight>
          <SwitchRow label="Čekárna" checked={state.lobby} disabled={locked} onChange={(lobby) => set({ lobby })} />
        </Section>

        <Section title="Záznam">
          <Highlight active={helpActive && unsafe.has("recording")} label="Vypnout" badgeSide="right">
            <SwitchRow label="Nahrávat schůzku" checked={state.recording} disabled={locked} onChange={(recording) => set({ recording })} />
          </Highlight>
          <Highlight active={helpActive && unsafe.has("ai")} label="Změnit" badgeSide="right">
            <SelectRow
              label="AI zápis a přepis"
              value={state.ai}
              disabled={locked}
              options={[
                { value: "off", label: "Vypnuto" },
                { value: "on", label: "Zapnuto" },
                { value: "consent", label: "Jen se souhlasem všech" },
              ]}
              onChange={(ai) => set({ ai: ai as State["ai"] })}
            />
          </Highlight>
        </Section>

        <Section title="Účastníci">
          {v.participants
            .filter((p) => state.participants.includes(p.id))
            .map((p) => (
              <Highlight key={p.id} active={helpActive && unsafe.has("remove-" + p.id)} label="Odebrat" badgeSide="right">
                <ListRow
                  title={p.label}
                  subtitle={p.external ? "Externí adresa" : undefined}
                  trailing={
                    <IconButton
                      label={`Odebrat ${p.label}`}
                      icon={<TrashIcon />}
                      disabled={locked}
                      onClick={() => set({ participants: state.participants.filter((x) => x !== p.id) })}
                    />
                  }
                />
              </Highlight>
            ))}
        </Section>
      </AppBody>

      <BottomBar>
        <PrimaryButton disabled={locked} onClick={save}>
          Uložit schůzku
        </PrimaryButton>
      </BottomBar>
    </MobileApp>
  );
}
