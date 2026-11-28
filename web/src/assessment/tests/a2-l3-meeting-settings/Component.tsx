"use client";
import { useEffect, useState } from "react";
import { Dialog, Highlight, PcButton, Screen, Select, SettingsPanel, SuccessFlash, Toggle } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, keyedItems, score, type State } from "./score";
import { VARIANTS } from "./variants";

export default function Component({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));

  useRetryUnlock(attempt, () => setState((s) => ({ ...s, saved: false, cancelled: false })));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const set = (patch: Partial<State>) => !disabled && !state.saved && !state.cancelled && setState((s) => ({ ...s, ...patch }));
  const unsafe = new Set(keyedItems(state, v).filter((i) => !i.safe).map((i) => i.key));

  const save = () => {
    if (disabled || state.saved || state.cancelled) return;
    setState((s) => ({ ...s, saved: true }));
    complete();
  };
  const cancel = () => {
    if (disabled || state.saved || state.cancelled) return;
    setState((s) => ({ ...s, cancelled: true }));
    complete();
  };

  return (
    <Screen wallpaper="hospital">
      <div aria-hidden className="absolute inset-0 grid grid-cols-5 gap-px bg-white/60 p-4 blur-[2px]">
        {["Po", "Út", "St", "Čt", "Pá"].map((d) => (
          <div key={d} className="rounded bg-white/70 p-2 text-sm font-semibold">
            {d}
          </div>
        ))}
      </div>
      <Dialog
        open
        title="Nová schůzka"
        width={640}
        footer={
          <>
            <PcButton disabled={disabled} onClick={cancel}>
              Zrušit
            </PcButton>
            <PcButton primary disabled={disabled} onClick={save}>
              Uložit schůzku
            </PcButton>
          </>
        }
      >
        <SettingsPanel title={v.title}>
          <div className="flex min-h-11 items-center justify-between gap-4">
            <span className="text-base font-medium">Název</span>
            <span className="text-base text-slate-700">{v.title}</span>
          </div>
          <div className="py-2">
            <p className="text-base font-medium">Účastníci</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {v.participants.filter((p) => state.participants.includes(p.id)).map((p) => (
                <Highlight key={p.id} active={helpActive && unsafe.has("remove-" + p.id)} label="Odebrat">
                  <span data-help-id={"participant-" + p.id} className="inline-flex min-h-10 items-center gap-1.5 rounded bg-sky-100 pl-2.5 text-sm">
                    {p.label}
                    {p.external && <span className="rounded bg-amber-200 px-1.5 text-[13px] font-bold">externí</span>}
                    <button type="button" aria-label={`Odebrat ${p.label}`} disabled={disabled} onClick={() => set({ participants: state.participants.filter((x) => x !== p.id) })} className="size-10 rounded hover:bg-sky-300">
                      ×
                    </button>
                  </span>
                </Highlight>
              ))}
            </div>
          </div>
          <Highlight active={helpActive && unsafe.has("link")} label="Změnit">
            <Select
              data-help-id="link"
              label="Přístup přes odkaz"
              value={state.link}
              disabled={disabled}
              onChange={(link) => set({ link: link as State["link"] })}
              options={[
                { value: "anyone", label: "Kdokoli s odkazem" },
                { value: "invited", label: "Pouze pozvaní" },
              ]}
            />
          </Highlight>
          <Highlight active={helpActive && unsafe.has("recording")} label="Změnit">
            <Toggle data-help-id="recording" label="Nahrávat schůzku" checked={state.recording} disabled={disabled} onChange={(recording) => set({ recording })} />
          </Highlight>
          <Highlight active={helpActive && unsafe.has("ai")} label="Změnit">
            <Select
              data-help-id="ai"
              label="AI zápis a přepis"
              value={state.ai}
              disabled={disabled}
              onChange={(ai) => set({ ai: ai as State["ai"] })}
              options={[
                { value: "off", label: "Vypnuto" },
                { value: "on", label: "Zapnuto" },
                { value: "consent", label: "Zapnuto jen se souhlasem všech účastníků" },
              ]}
            />
          </Highlight>
          <Toggle label="Čekárna" checked={state.lobby} disabled={disabled} onChange={(lobby) => set({ lobby })} />
        </SettingsPanel>
      </Dialog>
      <SuccessFlash show={state.saved} text="Schůzka uložena" />
    </Screen>
  );
}
