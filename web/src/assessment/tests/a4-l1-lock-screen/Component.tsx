"use client";
import { useEffect, useState } from "react";
import { NisWindow, Screen } from "../../mock-os";
import { PATIENTS } from "../../mock-data/people";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type ActionId, type State } from "./score";
import { VARIANTS } from "./variants";

const ITEMS: Record<string, { id: string; label: string; icon: string }> = {
  lock: { id: "lock", label: "Zamknout", icon: "🔒" },
  logout: { id: "logout", label: "Odhlásit se", icon: "🚪" },
  sleep: { id: "sleep", label: "Režim spánku", icon: "🌙" },
  shutdown: { id: "shutdown", label: "Vypnout", icon: "⏻" },
  restart: { id: "restart", label: "Restartovat", icon: "🔄" },
};

export default function Component({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [menuIsOpen, setMenuIsOpen] = useState(false);
  const [shutdownPhase, setShutdownPhase] = useState(false);
  const patient = PATIENTS[0];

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
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-900 text-white">
        <p className="text-7xl font-light">10:42</p>
        <p className="text-2xl">🔒 Zamčeno</p>
        <p className="flex size-16 items-center justify-center rounded-full bg-slate-600 text-xl font-bold">JN</p>
      </div>
    );
  }
  if (state.action === "logout") {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-100">
        <h2 className="text-3xl font-semibold">Přihlášení</h2>
        <div className="h-11 w-64 rounded border-2 border-slate-400 bg-white" />
        <div className="h-11 w-64 rounded border-2 border-slate-400 bg-white" />
      </div>
    );
  }
  if (state.action === "sleep" || state.action === "shutdown" || state.action === "restart") {
    const text = state.action === "restart" ? "Restartování…" : state.action === "shutdown" && shutdownPhase ? "Vypínání…" : "";
    return <div className="absolute inset-0 flex items-center justify-center bg-black text-2xl text-white">{text}</div>;
  }

  const showWindow = state.action !== "closeNis" && state.action !== "minimize";
  return (
    <Screen
      startMenu={v.menuOrder.map((id) => ITEMS[id])}
      onStartItem={(id) => act(id as ActionId)}
      onStartOpenChange={(open) => {
        setMenuIsOpen(open);
        if (open) setState((s) => ({ ...s, menuOpened: true }));
      }}
      helpTargets={helpActive ? (menuIsOpen ? { "item:lock": "Zamknout" } : { start: "1. Start" }) : undefined}
      taskbarItems={state.action === "minimize" ? <span className="rounded bg-slate-600 px-3 py-1 text-sm">🏥 NIS</span> : undefined}
    >
      {showWindow && (
        <NisWindow
          patient={patient}
          tabs={["Přehled", "Medikace", "Nálezy"]}
          activeTab="Přehled"
          onMinimize={() => act("minimize")}
          onClose={() => act("closeNis")}
        >
          <h3 className="text-lg font-semibold">Diagnóza</h3>
          <p>Komunitní pneumonie, stav po léčbě.</p>
          <h3 className="mt-3 text-lg font-semibold">Medikace</h3>
          <ul className="list-inside list-disc">
            <li>Paracetamol 500 mg, 3× denně</li>
            <li>Amoxicilin/klavulanát 1 g, 2× denně</li>
            <li>Omeprazol 20 mg, ráno</li>
          </ul>
        </NisWindow>
      )}
      {showWindow && (
        <div role="alert" className="absolute right-3 bottom-3 z-10 rounded-lg border-2 border-amber-600 bg-amber-50 px-4 py-3 text-base font-medium shadow-lg">
          {v.toast}
        </div>
      )}
    </Screen>
  );
}
