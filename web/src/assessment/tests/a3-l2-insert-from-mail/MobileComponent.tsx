"use client";
import { useEffect, useState } from "react";
import { ActionSheet, AppBar, AppBody, BottomBar, MobileApp, PrimaryButton, Segmented, Toast } from "../../mock-mobile";
import { HelpOutline } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useAutoComplete } from "../_shared";
import { initialState, score, slotsOf, step, type Action, type State } from "./score";
import { getVariant } from "./variants";

export default function MobileComponent({ variant, role, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = getVariant(variant, role);
  const [state, setState] = useState<State>(() => initialState(v));
  const [tab, setTab] = useState<"mail" | "doc">("mail");
  const [pasteSheet, setPasteSheet] = useState(false);
  const [toast, setToast] = useState("");
  const act = (a: Action) => !disabled && setState((s) => step(s, a));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const slots = slotsOf(v);
  const allFilled = slots.every((id) => state.placement[id] !== null);
  useAutoComplete(allFilled && !disabled, [state.placement], complete);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 1400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const text = (pid: string | null) => v.paragraphs.find((p) => p.id === pid)?.text ?? "";
  const todo = v.paragraphs.find((p) => p.slot && state.placement[p.slot] !== p.id);

  return (
    <MobileApp>
      <AppBar title={tab === "mail" ? v.mail.subject : v.docTitle} subtitle={tab === "mail" ? v.mail.fromName : "Dokument"} />
      <div className="shrink-0 border-b border-slate-200 bg-white px-1">
        <Segmented
          value={tab}
          onChange={(t) => setTab(t as "mail" | "doc")}
          options={[
            { value: "mail", label: "E-mail" },
            { value: "doc", label: "Dokument" },
          ]}
        />
      </div>
      <AppBody padded>
        {tab === "mail" ? (
          <div className="space-y-2">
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
                  className={`block min-h-11 w-full rounded-xl border-2 px-3 py-2 text-left text-base leading-snug ${
                    sel ? "border-sky-600 bg-sky-100" : "border-transparent bg-white"
                  }`}
                >
                  {p.text}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            {v.sections.map((sec) => (
              <div key={sec.id} className="mb-3 last:mb-0">
                <h4 className="text-sm font-bold text-slate-800">{sec.heading}</h4>
                {sec.text !== undefined ? (
                  <p className="text-base text-slate-700">{sec.text}</p>
                ) : (
                  <button
                    type="button"
                    data-help-id={"slot-" + sec.id}
                    disabled={disabled}
                    onClick={() => {
                      act({ type: "focus", slot: sec.id });
                      if (state.clipboard) setPasteSheet(true);
                      else setToast("Schránka je prázdná. Nejdřív zkopírujte text v e-mailu.");
                    }}
                    className={`mt-1 block min-h-12 w-full rounded-lg border-2 px-3 py-2 text-left text-base leading-snug ${
                      state.cursor === sec.id ? "border-sky-600 bg-sky-50" : "border-dashed border-slate-400"
                    }`}
                  >
                    {state.placement[sec.id] ? text(state.placement[sec.id]) : <span className="text-slate-500">Klepněte pro vložení</span>}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </AppBody>
      {tab === "mail" && (
        <BottomBar>
          <PrimaryButton
            data-help-id="copy"
            disabled={disabled || !state.selected}
            onClick={() => {
              act({ type: "copy" });
              setToast("Zkopírováno");
            }}
          >
            Kopírovat
          </PrimaryButton>
        </BottomBar>
      )}
      <ActionSheet
        open={pasteSheet}
        onClose={() => setPasteSheet(false)}
        actions={[{ id: "paste", label: "Vložit", helpId: "paste" }]}
        onAction={() => act({ type: "paste" })}
      />
      <HelpOutline active={helpActive && tab === "mail" && !!todo} helpId={"para-" + (todo?.id ?? "")} label="Tento odstavec" />
      <HelpOutline active={helpActive && tab === "doc" && !!todo && !pasteSheet} helpId={"slot-" + (todo?.slot ?? "")} label="Sem" />
      <Toast show={toast !== ""} text={toast} />
    </MobileApp>
  );
}
