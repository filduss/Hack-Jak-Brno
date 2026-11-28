"use client";
import { useCallback, useEffect, useState } from "react";
import { PcButton, Screen, SuccessFlash, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type State, type WrongAction } from "./score";
import { TokenEditor } from "./TokenEditor";
import { VARIANTS } from "./variants";

export default function Component({ variant, report, complete, fail, disabled }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const onSelect = useCallback((ids: string[]) => setState((s) => ({ ...s, selection: ids })), []);

  const applyBold = useCallback(
    (method: "button" | "shortcut") => {
      if (disabled) return;
      setState((s) => {
        if (s.selection.length === 0) return s;
        const allBold = s.selection.every((id) => s.bold.includes(id));
        const bold = allBold ? s.bold.filter((id) => !s.selection.includes(id)) : [...new Set([...s.bold, ...s.selection])];
        return { ...s, bold, method };
      });
    },
    [disabled],
  );

  const save = () => {
    if (disabled || state.saved) return;
    setState((s) => ({ ...s, saved: true }));
    complete();
  };


  return (
    <Screen
      >
      <Window title={v.docTitle} x={60} y={30} width={840} height={500}>
        <div
          className="flex h-full flex-col"
          onKeyDownCapture={(e) => {
            // Ctrl+B anywhere in the window (not only in the page)
            if (!disabled && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b" && !(e.target as HTMLElement).closest("[aria-label='Text dokumentu']")) {
              e.preventDefault();
              applyBold("shortcut");
            }
          }}
        >
          <div className="flex h-12 shrink-0 items-center gap-1 border-b border-slate-300 bg-slate-50 px-3">
            <button
              type="button"
              aria-label="Tučně"
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyBold("button")}
              className="size-11 rounded border-2 border-slate-500 bg-white text-lg font-bold hover:bg-slate-100"
            >
              B
            </button>
            {/* Marked wrong buttons (score.ts WRONG_ACTIONS): the task asks for bold only. */}
            <button
              type="button"
              aria-label="Kurzíva"
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => fail("italic" satisfies WrongAction)}
              className="size-11 rounded border-2 border-slate-500 bg-white text-lg italic hover:bg-slate-100"
            >
              I
            </button>
            <button
              type="button"
              aria-label="Podtržení"
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => fail("underline" satisfies WrongAction)}
              className="size-11 rounded border-2 border-slate-500 bg-white text-lg underline hover:bg-slate-100"
            >
              U
            </button>
            <span className="mx-2 text-slate-400">|</span>
            <PcButton disabled={disabled} onClick={save}>
              Uložit
            </PcButton>
          </div>
          <div className="min-h-0 flex-1">
            <TokenEditor
              lines={v.lines}
              bold={state.bold}
              selection={state.selection}
              onSelect={onSelect}
              onBold={applyBold}
              disabled={disabled}
            />
          </div>
        </div>
      </Window>
      <SuccessFlash show={state.saved} text="Uloženo" />
    </Screen>
  );
}
