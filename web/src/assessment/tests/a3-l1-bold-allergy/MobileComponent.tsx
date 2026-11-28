"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, MobileApp, Toast } from "../../mock-mobile";
import { HelpOutline, Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, score, tokenize, type State } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const tokens = tokenize(v.lines);

  useRetryUnlock(attempt, () => setState((s) => ({ ...s, saved: false })));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const selectWord = (id: string) => {
    if (disabled || state.saved) return;
    setState((s) => ({
      ...s,
      selection: s.selection[0] === id ? [] : [id],
    }));
  };

  const applyBold = () => {
    if (disabled || state.saved || state.selection.length === 0) return;
    setState((s) => {
      const id = s.selection[0];
      const bold = s.bold.includes(id) ? s.bold.filter((x) => x !== id) : [...s.bold, id];
      return { ...s, bold, method: "button" };
    });
  };

  const save = () => {
    if (disabled || state.saved) return;
    setState((s) => ({ ...s, saved: true }));
    complete();
  };

  const targetBold = state.bold.includes(v.targetTokenId);
  const targetSelected = state.selection.includes(v.targetTokenId);
  const helpStep = !helpActive ? 0 : targetBold ? 3 : targetSelected ? 2 : 1;

  return (
    <MobileApp>
      <AppBar
        title="NIS – Zpráva"
        subtitle={v.docTitle}
        actions={
          <button
            type="button"
            data-help-id="save"
            disabled={disabled || state.saved}
            onClick={save}
            className="min-h-11 rounded-xl bg-sky-700 px-3.5 text-sm font-semibold text-white active:bg-sky-800 disabled:opacity-40"
          >
            Uložit
          </button>
        }
      />

      {state.selection.length > 0 && (
        <div role="toolbar" aria-label="Formátování textu" className="flex shrink-0 items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-1.5">
          <Highlight active={helpStep === 2} label="2. B" badgeSide="left">
            <button
              type="button"
              aria-label="Tučně"
              aria-pressed={state.bold.includes(state.selection[0])}
              disabled={disabled}
              onClick={applyBold}
              className={`size-12 rounded-xl border-2 text-lg font-bold ${
                state.bold.includes(state.selection[0])
                  ? "border-sky-800 bg-sky-700 text-white"
                  : "border-slate-400 bg-white text-slate-900 active:bg-slate-100"
              }`}
            >
              B
            </button>
          </Highlight>
          <button type="button" aria-label="Kurzíva (nefunkční)" disabled={disabled} className="size-12 rounded-xl border border-slate-300 bg-white text-lg text-slate-500 italic">
            I
          </button>
          <button type="button" aria-label="Podtržení (nefunkční)" disabled={disabled} className="size-12 rounded-xl border border-slate-300 bg-white text-lg text-slate-500 underline">
            U
          </button>
        </div>
      )}

      <AppBody padded>
        <div className="space-y-3 text-base leading-relaxed">
          {v.lines.map((_, li) => (
            <p key={li} className="flex flex-wrap items-center gap-x-1 gap-y-1">
              {tokens
                .filter((t) => t.line === li)
                .map((t) => {
                  const isBold = state.bold.includes(t.id);
                  const isSel = state.selection.includes(t.id);
                  const btn = (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={isSel}
                      disabled={disabled || state.saved}
                      onClick={() => selectWord(t.id)}
                      className={`inline-flex min-h-11 items-center rounded-lg px-1.5 text-left transition-colors ${
                        isBold ? "font-bold" : "font-normal"
                      } ${isSel ? "bg-sky-100 ring-2 ring-sky-700" : "active:bg-slate-100"}`}
                    >
                      {t.text}
                    </button>
                  );
                  return helpStep === 1 && t.id === v.targetTokenId ? (
                    <Highlight key={t.id} active label="1. Klepněte">
                      {btn}
                    </Highlight>
                  ) : (
                    btn
                  );
                })}
            </p>
          ))}
        </div>
      </AppBody>

      <HelpOutline active={helpStep === 3} helpId="save" label="3. Uložit" />
      <Toast show={state.saved} text="Uloženo" />
    </MobileApp>
  );
}
