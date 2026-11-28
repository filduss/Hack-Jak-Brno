"use client";
// The physical desk of A5-L1: monitor, computer case, keyboard and mouse, drawn with plain boxes.
// A light that is on glows and is bright, one that is off is dark: the difference is brightness and
// the screen-reader label, never hue alone. Shared by the desktop and phone layouts (different sizes).
import { useEffect, useState } from "react";
import { isWorking, type State } from "./score";

const POWER = "⏻";

function Led({ on, size = "size-2.5" }: { on: boolean; size?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 rounded-full ${size} ${on ? "bg-sky-300 shadow-[0_0_8px_3px_rgba(125,211,252,0.85)]" : "bg-slate-950 ring-1 ring-slate-600"}`}
    />
  );
}

function PowerButton({ label, on, onPress, disabled, helpId, big = false }: { label: string; on: boolean; onPress: () => void; disabled: boolean; helpId: string; big?: boolean }) {
  return (
    <button
      type="button"
      data-help-id={helpId}
      aria-label={`${label}, kontrolka ${on ? "svítí" : "nesvítí"}`}
      disabled={disabled}
      onClick={onPress}
      className={`flex shrink-0 items-center justify-center rounded-full border-2 font-bold transition-transform active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
        big ? "size-14 text-2xl" : "size-11 text-xl"
      } ${on ? "border-sky-300 bg-slate-800 text-sky-200 shadow-[0_0_10px_2px_rgba(125,211,252,0.55)]" : "border-slate-500 bg-slate-800 text-slate-400"}`}
    >
      <span aria-hidden>{POWER}</span>
    </button>
  );
}

/** What the monitor shows. */
function ScreenContent({ state, place, compact }: { state: State; place: string; compact: boolean }) {
  const [dots, setDots] = useState(0);
  const booting = state.monitorOn && state.pc === "booting";
  useEffect(() => {
    if (!booting) return;
    const t = window.setInterval(() => setDots((d) => (d + 1) % 4), 300);
    return () => window.clearInterval(t);
  }, [booting]);

  if (!state.monitorOn) return null;
  if (state.pc === "off")
    return (
      <div className="flex h-full items-center justify-center">
        <div className={`rounded-md border border-slate-500 bg-slate-800/95 text-center text-slate-100 ${compact ? "px-3 py-2 text-sm" : "px-5 py-3 text-base"}`}>
          <p className="font-semibold">Žádný signál</p>
          <p className={`text-slate-300 ${compact ? "text-xs" : "text-sm"}`}>Zkontrolujte, zda je počítač zapnutý.</p>
        </div>
      </div>
    );
  if (state.pc === "booting")
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-200">
        <span aria-hidden className={`rounded-full border-4 border-slate-600 border-t-sky-300 motion-safe:animate-spin ${compact ? "size-7" : "size-10"}`} />
        <p className={compact ? "text-sm" : "text-base"}>Spouštění{".".repeat(dots)}</p>
      </div>
    );
  return (
    <div className="os-desktop-bg flex h-full flex-col items-center justify-center gap-1 text-center text-slate-900">
      <p className={`font-semibold ${compact ? "text-lg" : "text-2xl"}`}>Dobrý den</p>
      <p className={compact ? "text-sm" : "text-base"}>Přihlaste se kartou nebo jménem.</p>
      <p className={`text-slate-600 ${compact ? "text-xs" : "text-sm"}`}>{place}</p>
    </div>
  );
}

export interface DeskProps {
  state: State;
  place: string;
  disabled: boolean;
  onMonitor: () => void;
  onPc: () => void;
  onKeyboard: () => void;
  onMouse: () => void;
}

export function Monitor({ state, place, disabled, onMonitor, compact }: DeskProps & { compact: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-full rounded-2xl bg-gradient-to-b from-slate-700 to-slate-800 p-2.5 pb-0 shadow-[0_18px_40px_rgba(15,23,42,0.35)]">
        <div
          role="img"
          aria-label={`Obrazovka monitoru: ${!state.monitorOn || state.pc === "off" ? (state.monitorOn ? "Žádný signál" : "černá") : state.pc === "booting" ? "spouštění" : "přihlašovací obrazovka"}`}
          className={`overflow-hidden rounded-md bg-[#05070a] ${compact ? "aspect-[16/10]" : "h-[300px]"}`}
        >
          <div aria-hidden className="size-full">
            <ScreenContent state={state} place={place} compact={compact} />
          </div>
        </div>
        <div className={`flex items-center justify-end gap-2.5 px-2 ${compact ? "h-14" : "h-14"}`}>
          <span className="mr-auto text-xs font-semibold tracking-[0.2em] text-slate-400">MONITOR</span>
          <Led on={state.monitorOn} />
          <PowerButton label="Tlačítko napájení monitoru" on={state.monitorOn} onPress={onMonitor} disabled={disabled} helpId="monitor-power" />
        </div>
      </div>
      <div aria-hidden className="h-6 w-16 bg-gradient-to-b from-slate-600 to-slate-500" />
      <div aria-hidden className="h-2.5 w-44 rounded-t-lg bg-slate-500" />
    </div>
  );
}

export function Tower({ state, disabled, onPc, compact }: DeskProps & { compact: boolean }) {
  const lit = state.pc !== "off";
  return (
    <div
      className={`flex flex-col items-center gap-3 rounded-xl border border-slate-900/40 bg-gradient-to-br from-slate-600 via-slate-700 to-slate-800 py-4 shadow-[0_14px_30px_rgba(15,23,42,0.35)] ${
        compact ? "h-[168px] w-[96px]" : "h-[300px] w-[140px]"
      }`}
    >
      <span className="text-[10px] font-semibold tracking-[0.2em] text-slate-300">POČÍTAČ</span>
      <PowerButton label="Tlačítko napájení počítače" on={lit} onPress={onPc} disabled={disabled} helpId="pc-power" big />
      <Led on={lit} size="size-2" />
      <div aria-hidden className="mt-auto flex w-3/5 flex-col gap-1.5">
        {Array.from({ length: compact ? 3 : 6 }, (_, i) => (
          <span key={i} className="h-1 rounded-full bg-slate-900/50" />
        ))}
      </div>
    </div>
  );
}

export function Keyboard({ disabled, onKeyboard, compact }: DeskProps & { compact: boolean }) {
  return (
    <button
      type="button"
      aria-label="Klávesnice"
      disabled={disabled}
      onClick={onKeyboard}
      className={`grid shrink-0 grid-cols-12 gap-1 rounded-lg border border-slate-400 bg-slate-200 p-2 shadow-md transition-transform active:scale-[0.99] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
        compact ? "h-14 w-[210px]" : "h-[76px] w-[420px]"
      }`}
    >
      {Array.from({ length: 36 }, (_, i) => (
        <span key={i} aria-hidden className="rounded-[3px] bg-white shadow-[0_1px_0_rgba(15,23,42,0.25)]" />
      ))}
    </button>
  );
}

export function Mouse({ disabled, onMouse }: DeskProps) {
  return (
    <button
      type="button"
      aria-label="Myš"
      disabled={disabled}
      onClick={onMouse}
      className="flex h-16 w-11 shrink-0 justify-center rounded-[22px] border border-slate-400 bg-slate-100 pt-2 shadow-md transition-transform active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
    >
      <span aria-hidden className="h-4 w-0.5 rounded bg-slate-400" />
    </button>
  );
}

export { isWorking };
