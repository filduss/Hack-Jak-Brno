"use client";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { LockIcon, PowerIcon, RestartIcon } from "../../mock-mobile";
import { FolderTile, Screen, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type ActionId, type State } from "./score";
import { VARIANTS } from "./variants";

// Desktop start menu keeps only the three power choices; the variant's menuOrder sets their order.
const ICON = "size-5";
const ITEMS: Partial<Record<ActionId, { id: ActionId; label: string; icon: ReactNode }>> = {
  lock: { id: "lock", label: "Zamknout", icon: <LockIcon className={ICON} /> },
  shutdown: { id: "shutdown", label: "Vypnout", icon: <PowerIcon className={ICON} /> },
  restart: { id: "restart", label: "Restartovat", icon: <RestartIcon className={ICON} /> },
};

export default function Component({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [menuIsOpen, setMenuIsOpen] = useState(false);
  const [shutdownPhase, setShutdownPhase] = useState(false);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const act = (id: ActionId) => {
    if (disabled || state.action) return;
    setState((s) => ({ ...s, action: id }));
    if (id === "shutdown") {
      setShutdownPhase(true);
      window.setTimeout(() => setShutdownPhase(false), 300);
    }
    window.setTimeout(complete, 500);
  };

  // End states
  if (state.action === "lock") {
    return (
      <div className="os-pop-in absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-900 text-white">
        <p className="text-7xl font-light tabular-nums">10:42</p>
        <p className="text-2xl font-medium">Zamčeno</p>
        <p className="flex size-16 items-center justify-center rounded-full bg-slate-700 text-xl font-bold">JN</p>
      </div>
    );
  }
  if (state.action === "shutdown" || state.action === "restart") {
    const text = state.action === "restart" ? "Restartování…" : shutdownPhase ? "Vypínání…" : "";
    return <div className="absolute inset-0 flex items-center justify-center bg-black text-2xl text-white">{text}</div>;
  }

  return (
    <Screen
      startMenu={v.menuOrder.flatMap((id) => ITEMS[id] ?? [])}
      onStartItem={(id) => act(id as ActionId)}
      onStartOpenChange={(open) => {
        setMenuIsOpen(open);
        if (open) setState((s) => ({ ...s, menuOpened: true }));
      }}
      helpTargets={helpActive ? (menuIsOpen ? { "item:lock": "Zamknout" } : { start: "1. Start" }) : undefined}
      taskbarItems={<span className="rounded-lg bg-slate-200 px-3 py-1 text-sm font-medium text-slate-800">Poznámky</span>}
    >
      <div className="absolute top-3 left-3 flex flex-col">
        <FolderTile name="Dokumenty" />
        <FolderTile name="Obrázky" />
        <FolderTile name="Stažené soubory" />
      </div>
      <Window title="Poznámky – rozepsané" x={220} y={40} width={520} height={300}>
        <div className="space-y-2 p-4 text-base text-slate-800">
          <p className="font-semibold">Na zítra</p>
          <ul className="list-inside list-disc">
            <li>Objednat papír do tiskárny</li>
            <li>Poslat rozpis služeb</li>
            <li>Domluvit poradu na čtvrtek</li>
          </ul>
          <p className="text-slate-500">Dopsat…</p>
        </div>
      </Window>
    </Screen>
  );
}
