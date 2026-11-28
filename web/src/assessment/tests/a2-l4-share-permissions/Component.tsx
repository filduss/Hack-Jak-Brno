"use client";
import { useEffect, useState } from "react";
import { ChatMessage, Highlight, PcButton, Screen, Select, SuccessFlash, Toggle, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, mismatches, score, type Expiry, type Perm, type State } from "./score";
import { TODAY, VARIANTS } from "./variants";

const PERMS: { value: Perm; label: string }[] = [
  { value: "none", label: "Bez přístupu" },
  { value: "view", label: "Zobrazit" },
  { value: "comment", label: "Komentovat" },
  { value: "edit", label: "Upravovat" },
];
const EXPIRY: { value: Expiry; label: string }[] = [
  { value: "none", label: "Bez omezení" },
  { value: "month", label: "Do konce měsíce" },
  { value: "30d", label: "30 dní" },
  { value: "nextMonth", label: "Do konce příštího měsíce" },
];

export default function Component({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));

  useRetryUnlock(attempt, () => setState((s) => ({ ...s, saved: false })));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const bad = mismatches(state, v);
  const edit = (fn: (s: State) => State) => !disabled && !state.saved && setState(fn);

  const save = () => {
    if (disabled || state.saved) return;
    setState((s) => ({ ...s, saved: true }));
    complete();
  };

  return (
    <Screen>
      <div className="absolute top-5 left-5 w-[300px]" data-help-id="brief">
        <ChatMessage from="Mgr. Eva Králová – projekt NIS" time="10:31" text={v.brief} />
      </div>
      <Window title={`Sdílet ‚${v.folder}‘`} icon="🔗" x={340} y={20} width={600} height={500}>
        <div className="flex h-full flex-col p-3">
          <div className="flex-1 space-y-1 overflow-auto">
            <div className="grid grid-cols-[170px_190px_1fr] gap-2 border-b-2 border-slate-400 pb-1 text-sm font-semibold">
              <span>Skupina</span>
              <span>Oprávnění</span>
              <span>Platnost</span>
            </div>
            {v.groups.map((g) => (
              <div key={g.id} className="grid grid-cols-[170px_190px_1fr] items-center gap-2 border-b border-slate-200 py-1">
                <span className="text-sm">{g.label}</span>
                <Highlight active={helpActive && bad.has("perm-" + g.id)} label="Zkontrolujte">
                  <Select
                    data-help-id={"perm-" + g.id}
                    label=""
                    value={state.perms[g.id]}
                    disabled={disabled}
                    options={PERMS}
                    onChange={(p) => edit((s) => ({ ...s, perms: { ...s.perms, [g.id]: p as Perm } }))}
                  />
                </Highlight>
                {g.external ? (
                  <Highlight active={helpActive && bad.has("exp-" + g.id)} label="Zkontrolujte">
                    <Select
                      data-help-id={"exp-" + g.id}
                      label=""
                      value={state.expiry[g.id]}
                      disabled={disabled}
                      options={EXPIRY}
                      onChange={(e) => edit((s) => ({ ...s, expiry: { ...s.expiry, [g.id]: e as Expiry } }))}
                    />
                  </Highlight>
                ) : (
                  <span className="text-slate-500">—</span>
                )}
              </div>
            ))}
            <Highlight active={helpActive && bad.has("link")} label="Zkontrolujte">
              <Toggle data-help-id="link" label="Odkaz pro kohokoli" checked={state.publicLink} disabled={disabled} onChange={(publicLink) => edit((s) => ({ ...s, publicLink }))} />
            </Highlight>
          </div>
          <div className="flex items-center justify-between border-t border-slate-300 pt-2">
            <span className="text-sm text-slate-600">Dnes: {TODAY}</span>
            <PcButton primary disabled={disabled} onClick={save}>
              Uložit
            </PcButton>
          </div>
        </div>
      </Window>
      <SuccessFlash show={state.saved} text="Sdílení uloženo" />
    </Screen>
  );
}
