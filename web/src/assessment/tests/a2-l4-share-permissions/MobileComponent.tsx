"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, BottomBar, MobileApp, PrimaryButton, Section, SelectRow, SwitchRow, type SheetOption } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, mismatches, score, type Expiry, type Perm, type State } from "./score";
import { TODAY, VARIANTS } from "./variants";

const PERMS: SheetOption[] = [
  { value: "none", label: "Bez přístupu" },
  { value: "view", label: "Zobrazit" },
  { value: "comment", label: "Komentovat" },
  { value: "edit", label: "Upravovat" },
];
const EXPIRY: SheetOption[] = [
  { value: "none", label: "Bez omezení" },
  { value: "month", label: "Do konce měsíce" },
  { value: "30d", label: "30 dní" },
  { value: "nextMonth", label: "Do konce příštího měsíce" },
];

export default function MobileComponent({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));
  const [briefOpen, setBriefOpen] = useState(true);

  useRetryUnlock(attempt, () => setState((s) => ({ ...s, saved: false })));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const locked = disabled || state.saved;
  const bad = mismatches(state, v);
  const edit = (fn: (s: State) => State) => !locked && setState(fn);

  const save = () => {
    if (locked) return;
    setState((s) => ({ ...s, saved: true }));
    complete();
  };

  return (
    <MobileApp>
      <AppBar title="Sdílení složky" subtitle={v.folder} />
      <div className="shrink-0 border-b border-slate-200 bg-sky-50 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-sky-950">Zpráva od vedoucí projektu</span>
          <button
            type="button"
            onClick={() => setBriefOpen((o) => !o)}
            className="min-h-11 px-2 text-sm font-semibold text-sky-800"
          >
            {briefOpen ? "Skrýt" : "Zobrazit"}
          </button>
        </div>
        {briefOpen && (
          <div className="mt-1 space-y-1 text-sm leading-snug text-slate-800">
            <p>{v.brief}</p>
            <p className="text-xs text-slate-600">Dnes: {TODAY}</p>
          </div>
        )}
      </div>

      <AppBody>
        {v.groups.map((g) => (
          <Section key={g.id} title={g.label}>
            <Highlight active={helpActive && bad.has("perm-" + g.id)} label="Zkontrolujte" badgeSide="right">
              <SelectRow
                label="Oprávnění"
                value={state.perms[g.id]}
                options={PERMS}
                disabled={locked}
                onChange={(p) => edit((s) => ({ ...s, perms: { ...s.perms, [g.id]: p as Perm } }))}
              />
            </Highlight>
            {g.external && (
              <Highlight active={helpActive && bad.has("exp-" + g.id)} label="Zkontrolujte" badgeSide="right">
                <SelectRow
                  label="Platnost"
                  value={state.expiry[g.id]}
                  options={EXPIRY}
                  disabled={locked}
                  onChange={(e) => edit((s) => ({ ...s, expiry: { ...s.expiry, [g.id]: e as Expiry } }))}
                />
              </Highlight>
            )}
          </Section>
        ))}

        <Section title="Veřejný odkaz">
          <Highlight active={helpActive && bad.has("link")} label="Vypnout" badgeSide="right">
            <SwitchRow
              label="Odkaz pro kohokoli"
              checked={state.publicLink}
              disabled={locked}
              onChange={(publicLink) => edit((s) => ({ ...s, publicLink }))}
            />
          </Highlight>
        </Section>
      </AppBody>

      <BottomBar>
        <PrimaryButton disabled={locked} onClick={save}>
          Uložit nastavení
        </PrimaryButton>
      </BottomBar>
    </MobileApp>
  );
}
