"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, MobileApp, Toast } from "../../mock-mobile";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, tokenize, type State, type WrongAction } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, complete, fail, disabled }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const tokens = tokenize(v.lines);
  const hasSel = state.selection.length > 0;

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

  return (
    <MobileApp>
      <AppBar
        title="NIS – Zpráva"
        subtitle={v.docTitle}
        actions={
          <button
            type="button"
            disabled={disabled || state.saved}
            onClick={save}
            className="min-h-11 rounded-xl bg-sky-700 px-3.5 text-sm font-semibold text-white active:bg-sky-800 disabled:opacity-40"
          >
            Uložit
          </button>
        }
      />

      {/* The note reads like a document on a phone: flowing text, a tapped word gets the blue
          selection mark. Every word is still a button (keyboard, screen reader) with a taller invisible tap area (::after). */}
      <AppBody>
        <div className="mx-3 my-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-lg leading-[2.2] text-slate-900 shadow-sm">
          {v.lines.map((_, li) => (
            <p key={li}>
              {tokens
                .filter((t) => t.line === li)
                .map((t, i) => {
                  const isBold = state.bold.includes(t.id);
                  const isSel = state.selection.includes(t.id);
                  return (
                    <span key={t.id}>
                      {i > 0 && " "}
                      <button
                        type="button"
                        aria-pressed={isSel}
                        disabled={disabled || state.saved}
                        onClick={() => selectWord(t.id)}
                        className={`relative -mx-0.5 rounded-sm px-0.5 leading-snug after:absolute after:-inset-y-2 after:inset-x-0 after:content-[''] ${
                          isBold ? "font-bold" : "font-normal"
                        } ${isSel ? "bg-sky-200 text-slate-950" : ""}`}
                      >
                        {t.text}
                      </button>
                    </span>
                  );
                })}
            </p>
          ))}
        </div>
      </AppBody>

      {/* Formatting bar stays at the bottom, like above the phone keyboard, so nothing jumps;
          it only works once a word is selected. */}
      <div
        role="toolbar"
        aria-label="Formátování textu"
        className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2"
      >
        <button
          type="button"
          aria-label="Tučně"
          aria-pressed={hasSel && state.bold.includes(state.selection[0])}
          disabled={disabled || !hasSel || state.saved}
          onClick={applyBold}
          className={`size-12 rounded-xl border-2 text-lg font-bold disabled:opacity-40 ${
            hasSel && state.bold.includes(state.selection[0])
              ? "border-sky-800 bg-sky-700 text-white"
              : "border-slate-400 bg-white text-slate-900 active:bg-slate-100"
          }`}
        >
          B
        </button>
        {/* Marked wrong buttons (score.ts WRONG_ACTIONS): the task asks for bold only. */}
        <button
          type="button"
          aria-label="Kurzíva"
          disabled={disabled || !hasSel || state.saved}
          onClick={() => fail("italic" satisfies WrongAction)}
          className="size-12 rounded-xl border-2 border-slate-400 bg-white text-lg text-slate-900 italic active:bg-slate-100 disabled:opacity-40"
        >
          I
        </button>
        <button
          type="button"
          aria-label="Podtržení"
          disabled={disabled || !hasSel || state.saved}
          onClick={() => fail("underline" satisfies WrongAction)}
          className="size-12 rounded-xl border-2 border-slate-400 bg-white text-lg text-slate-900 underline active:bg-slate-100 disabled:opacity-40"
        >
          U
        </button>
      </div>

      <Toast show={state.saved} text="Uloženo" />
    </MobileApp>
  );
}
