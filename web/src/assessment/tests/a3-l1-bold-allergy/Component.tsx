"use client";
import { useCallback, useEffect, useState } from "react";
import { Highlight, PcButton, Screen, SuccessFlash, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, score, type State } from "./score";
import { TokenEditor } from "./TokenEditor";
import { VARIANTS } from "./variants";

export default function Component({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useRetryUnlock(attempt, () => setState((s) => ({ ...s, saved: false })));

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

  const targetBold = state.bold.includes(v.targetTokenId);
  const helpStep = !helpActive ? 0 : !targetBold ? 1 : 2;

  return (
    <Screen
      >
      <Window title={v.docTitle} icon="📄" x={60} y={30} width={840} height={500}>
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
            <Highlight active={helpStep === 1 && !targetBold && state.selection.length > 0} label="2. B">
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
            </Highlight>
            <button type="button" aria-label="Kurzíva (nefunkční)" onMouseDown={(e) => e.preventDefault()} className="size-11 rounded border-2 border-slate-300 bg-white text-lg italic">
              I
            </button>
            <button type="button" aria-label="Podtržení (nefunkční)" onMouseDown={(e) => e.preventDefault()} className="size-11 rounded border-2 border-slate-300 bg-white text-lg underline">
              U
            </button>
            <span className="mx-2 text-slate-400">|</span>
            <Highlight active={helpStep === 2} label="3. Uložit">
              <PcButton data-help-id="save" disabled={disabled} onClick={save}>
                💾 Uložit
              </PcButton>
            </Highlight>
          </div>
          <div className="min-h-0 flex-1">
            <TokenEditor
              lines={v.lines}
              bold={state.bold}
              selection={state.selection}
              onSelect={onSelect}
              onBold={applyBold}
              disabled={disabled}
              helpTargetId={helpStep === 1 && !targetBold && state.selection.length === 0 ? v.targetTokenId : null}
            />
          </div>
        </div>
      </Window>
      <SuccessFlash show={state.saved} text="Uloženo" />
    </Screen>
  );
}
