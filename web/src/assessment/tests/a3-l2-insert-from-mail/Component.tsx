"use client";
import { useEffect, useState } from "react";
import { HelpPointer, PcButton, Screen, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useAutoComplete } from "../_shared";
import { canPaste, initialState, score, slotsOf, step, type Action, type State } from "./score";
import { getVariant } from "./variants";

export default function Component({ variant, role, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = getVariant(variant, role);
  const [state, setState] = useState<State>(() => initialState(v));
  const act = (a: Action) => !disabled && setState((s) => step(s, a));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const slots = slotsOf(v);
  const allFilled = slots.every((id) => state.placement[id] !== null);
  useAutoComplete(allFilled && !disabled, [state.placement], complete);

  // Ctrl+C / Ctrl+V, as in any mail client and text editor.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || disabled) return;
      const k = e.key.toLowerCase();
      if (k === "c") setState((s) => step(s, { type: "copy" }));
      if (k === "v") {
        e.preventDefault();
        setState((s) => step(s, { type: "paste" }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [disabled]);

  const text = (pid: string | null) => v.paragraphs.find((p) => p.id === pid)?.text ?? "";
  const todo = v.paragraphs.find((p) => p.slot && state.placement[p.slot] !== p.id);

  return (
    <Screen>
      <Window title={`Pošta – ${v.mail.subject}`} x={12} y={10} width={452} height={530}>
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 p-2">
            <PcButton data-help-id="copy" disabled={disabled || !state.selected} onClick={() => act({ type: "copy" })}>
              Kopírovat
            </PcButton>
            <span className="text-sm text-slate-500">Ctrl+C</span>
          </div>
          <div className="border-b border-slate-200 px-3 py-2">
            <p className="font-semibold text-slate-900">{v.mail.subject}</p>
            <p className="text-sm text-slate-600">
              Od: {v.mail.fromName} &lt;{v.mail.fromAddress}&gt;
            </p>
          </div>
          <div className="flex-1 space-y-1.5 overflow-auto p-3">
            {v.paragraphs.map((p) => {
              const sel = state.selected === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={sel}
                  data-help-id={"para-" + p.id}
                  disabled={disabled}
                  onClick={() => act({ type: "select", id: p.id })}
                  className={`block w-full rounded-md px-2 py-1.5 text-left text-[15px] leading-snug ${
                    sel ? "bg-sky-200/80 text-slate-950 ring-2 ring-sky-600" : "hover:bg-slate-100"
                  }`}
                >
                  {p.text}
                </button>
              );
            })}
          </div>
          <p className="border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-600">
            Schránka: {state.clipboard ? `„${text(state.clipboard).slice(0, 40)}…“` : "prázdná"}
          </p>
        </div>
      </Window>

      <Window title={`Dokument – ${v.docTitle}`} x={476} y={10} width={472} height={530}>
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 p-2">
            <PcButton data-help-id="paste" disabled={disabled || !canPaste(state)} onClick={() => act({ type: "paste" })}>
              Vložit
            </PcButton>
            <span className="text-sm text-slate-500">Ctrl+V</span>
          </div>
          <div className="flex-1 overflow-auto bg-slate-100 p-3">
            <div className="rounded border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="mb-2 text-lg font-semibold">{v.docTitle}</h3>
              {v.sections.map((sec) => (
                <div key={sec.id} className="mb-2">
                  <h4 className="text-sm font-bold text-slate-800">{sec.heading}</h4>
                  {sec.text !== undefined ? (
                    <p className="text-[15px] text-slate-700">{sec.text}</p>
                  ) : (
                    <button
                      type="button"
                      data-help-id={"slot-" + sec.id}
                      disabled={disabled}
                      onClick={() => act({ type: "focus", slot: sec.id })}
                      className={`mt-0.5 block min-h-11 w-full rounded border-2 px-2 py-1 text-left text-[15px] leading-snug ${
                        state.cursor === sec.id ? "border-sky-600 bg-sky-50" : "border-dashed border-slate-400 hover:bg-slate-50"
                      }`}
                    >
                      {state.placement[sec.id] ? (
                        text(state.placement[sec.id])
                      ) : (
                        <span className="text-slate-500">{state.cursor === sec.id ? "| (vložte text)" : "[doplňte – klikněte sem]"}</span>
                      )}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Window>
      <HelpPointer active={helpActive && !!todo} fromHelpId={"para-" + (todo?.id ?? "")} toHelpId={"slot-" + (todo?.slot ?? "")} label="Sem" />
    </Screen>
  );
}
