"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, MobileApp, Segmented, Toast } from "../../mock-mobile";
import type { TestComponentProps } from "../../test-types";
import { useAutoComplete } from "../_shared";
import { canPaste, initialState, score, slotsOf, step, type Action, type State } from "./score";
import { getVariant } from "./variants";

// Phone copy and paste as the phone itself does it: tap text → a small "Kopírovat" bubble; tap an empty
// place → a "Vložit" bubble. No copy/paste buttons in the app bars.
function Bubble({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="os-pop-in absolute -top-12 left-3 z-10 min-h-11 rounded-xl bg-slate-900 px-4 text-base font-semibold text-white shadow-lg active:bg-slate-700"
    >
      {label}
    </button>
  );
}

export default function MobileComponent({ variant, report, complete, disabled }: TestComponentProps) {
  const v = getVariant(variant);
  const [state, setState] = useState<State>(() => initialState(v));
  const [tab, setTab] = useState<"mail" | "doc">("mail");
  const [bubble, setBubble] = useState<string | null>(null); // paragraph or slot id showing a bubble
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

  return (
    <MobileApp>
      <AppBar title={tab === "mail" ? v.mail.subject : v.docTitle} subtitle={tab === "mail" ? v.mail.fromName : "Dokument"} />
      <div className="shrink-0 border-b border-slate-200 bg-white px-1">
        <Segmented
          value={tab}
          onChange={(t) => {
            setTab(t as "mail" | "doc");
            setBubble(null);
          }}
          options={[
            { value: "mail", label: "E-mail" },
            { value: "doc", label: "Dokument" },
          ]}
        />
      </div>
      <AppBody padded>
        <div className="pt-12" onClick={(e) => e.target === e.currentTarget && setBubble(null)}>
          {tab === "mail" ? (
            <div className="space-y-2">
              {v.paragraphs.map((p) => {
                const sel = state.selected === p.id;
                return (
                  <div key={p.id} className="relative">
                    <button
                      type="button"
                      aria-pressed={sel}
                      disabled={disabled}
                      onClick={() => {
                        act({ type: "select", id: p.id });
                        setBubble(p.id);
                      }}
                      className={`block min-h-11 w-full rounded-xl border-2 px-3 py-2 text-left text-base leading-snug ${
                        sel ? "border-sky-600 bg-sky-100" : "border-transparent bg-white"
                      }`}
                    >
                      {p.text}
                    </button>
                    {bubble === p.id && sel && !disabled && (
                      <Bubble
                        label="Kopírovat"
                        onClick={() => {
                          act({ type: "copy" });
                          setBubble(null);
                          setToast("Zkopírováno");
                        }}
                      />
                    )}
                  </div>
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
                    <div className="relative">
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          act({ type: "focus", slot: sec.id });
                          setBubble(sec.id);
                        }}
                        className={`mt-1 block min-h-12 w-full rounded-lg border-2 px-3 py-2 text-left text-base leading-snug ${
                          state.cursor === sec.id ? "border-sky-600 bg-sky-50" : "border-dashed border-slate-400"
                        }`}
                      >
                        {state.placement[sec.id] ? text(state.placement[sec.id]) : <span className="text-slate-500">{state.cursor === sec.id ? "|" : "(doplňte)"}</span>}
                      </button>
                      {bubble === sec.id && state.cursor === sec.id && canPaste(state) && !disabled && (
                        <Bubble
                          label="Vložit"
                          onClick={() => {
                            act({ type: "paste" });
                            setBubble(null);
                          }}
                        />
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </AppBody>
      <Toast show={toast !== ""} text={toast} />
    </MobileApp>
  );
}
