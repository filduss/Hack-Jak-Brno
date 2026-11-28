"use client";
import { useEffect, useState } from "react";
import { ActionSheet, AppBar, AppBody, BottomBar, IconButton, LockIcon, MobileApp, Section, UserIcon } from "../../mock-mobile";
import { HelpOutline } from "../../mock-os";
import { PATIENTS } from "../../mock-data/people";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type ActionId, type State } from "./score";
import { VARIANTS } from "./variants";

const MOBILE_ITEMS: Partial<Record<ActionId, { id: ActionId; label: string }>> = {
  lock: { id: "lock", label: "Zamknout" },
  logout: { id: "logout", label: "Odhlásit se" },
  restart: { id: "restart", label: "Restartovat aplikaci" },
};

export default function MobileComponent({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [sheetOpen, setSheetOpen] = useState(false);
  const patient = PATIENTS[0];

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const act = (id: ActionId) => {
    if (disabled || state.action) return;
    setState((s) => ({ ...s, action: id }));
    window.setTimeout(complete, 500);
  };

  if (state.action === "lock") {
    return (
      <MobileApp className="items-center justify-center bg-slate-900 px-6 text-center text-white">
        <LockIcon className="size-12 text-slate-300" />
        <p className="mt-4 text-5xl font-light">10:42</p>
        <p className="mt-3 text-xl font-semibold">Zamčeno</p>
        <p className="mt-1 text-base text-slate-300">Odemkněte otiskem nebo PINem</p>
      </MobileApp>
    );
  }
  if (state.action === "logout") {
    return (
      <MobileApp className="items-center justify-center bg-slate-100 px-6 text-center">
        <h2 className="text-2xl font-semibold text-slate-900">Přihlášení do NIS</h2>
        <p className="mt-2 text-base text-slate-600">Byli jste odhlášeni.</p>
      </MobileApp>
    );
  }
  if (state.action === "restart") {
    return (
      <MobileApp className="items-center justify-center bg-slate-900 px-6 text-center text-white">
        <p className="text-xl font-medium">Restartování aplikace…</p>
      </MobileApp>
    );
  }

  const showCard = state.action !== "closeNis" && state.action !== "minimize";
  const sheetActions = v.menuOrder
    .map((id) => MOBILE_ITEMS[id])
    .filter((item): item is { id: ActionId; label: string } => Boolean(item))
    .map((item) => ({
      id: item.id,
      label: item.label,
      helpId: item.id === "lock" ? "act-lock" : undefined,
    }));

  return (
    <MobileApp>
      <div role="alert" className="shrink-0 border-b border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-slate-900">
        {v.toast}
      </div>
      <AppBar
        title="NIS"
        subtitle={showCard ? `${patient.name} · ${patient.ward}` : "Domovská obrazovka"}
        actions={
          <>
            {showCard && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => act("closeNis")}
                className="min-h-11 rounded-lg px-2.5 text-sm font-medium text-slate-700 active:bg-slate-100"
              >
                Zavřít kartu
              </button>
            )}
            <IconButton
              label="Můj profil"
              icon={<UserIcon />}
              helpId="profile"
              disabled={disabled}
              onClick={() => {
                setSheetOpen(true);
                setState((s) => ({ ...s, menuOpened: true }));
              }}
            />
          </>
        }
      />

      <AppBody>
        {showCard ? (
          <>
            <Section title="Diagnóza">
              <p className="px-4 py-3 text-base">Komunitní pneumonie, stav po léčbě.</p>
            </Section>
            <Section title="Medikace">
              <ul className="divide-y divide-slate-200 px-4 text-base">
                <li className="py-2.5">Paracetamol 500 mg, 3× denně</li>
                <li className="py-2.5">Amoxicilin/klavulanát 1 g, 2× denně</li>
                <li className="py-2.5">Omeprazol 20 mg, ráno</li>
              </ul>
            </Section>
          </>
        ) : (
          <div className="p-6 text-center text-base text-slate-600">
            {state.action === "minimize" ? "Aplikace NIS byla skryta na pozadí." : "Karta pacienta byla zavřena."}
          </div>
        )}
      </AppBody>

      <BottomBar>
        <button
          type="button"
          disabled={disabled}
          onClick={() => act("minimize")}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 text-base font-medium text-slate-800 active:bg-slate-100"
        >
          <span aria-hidden>⌂</span>
          <span>Domů</span>
        </button>
      </BottomBar>

      <ActionSheet
        open={sheetOpen}
        title="Účet pracovníka"
        onClose={() => setSheetOpen(false)}
        onAction={(id) => act(id as ActionId)}
        actions={sheetActions}
      />

      <HelpOutline active={helpActive && !sheetOpen} helpId="profile" label="1. Profil" />
      <HelpOutline active={helpActive && sheetOpen} helpId="act-lock" label="2. Zamknout" />
    </MobileApp>
  );
}
