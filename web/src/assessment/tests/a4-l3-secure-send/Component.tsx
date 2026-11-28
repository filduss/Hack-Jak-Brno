"use client";
import { useEffect, useState } from "react";
import { AttachmentChip, FilePicker, Highlight, PcButton, RecipientInput, Screen, SuccessFlash, TextInput, Toggle, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, problemsIn, score, type State } from "./score";
import { VARIANTS } from "./variants";

export default function Component({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));

  useRetryUnlock(attempt, () => setState((s) => ({ ...s, sent: false, pickerOpen: false })));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const problems = problemsIn(state, v);
  const label = (id: string) => {
    const a = v.addressBook.find((x) => x.id === id)!;
    return a.label + (a.external ? " · mimo FN" : "");
  };
  const chips = (ids: string[]) => ids.map((id) => ({ id, label: label(id) }));
  const suggest = (chosen: string[]) => v.addressBook.filter((a) => !chosen.includes(a.id)).map((a) => ({ id: a.id, label: label(a.id) }));
  const edit = (patch: Partial<State>) => !disabled && !state.sent && setState((s) => ({ ...s, ...patch }));

  const send = () => {
    if (disabled || state.sent || state.to.length === 0) return;
    setState((s) => ({ ...s, sent: true }));
    complete();
  };

  return (
    <Screen>
      <Window title="Nová zpráva" icon="✉️">
        <div className="space-y-2 p-3">
          <Highlight active={helpActive && problems.has("badRecipient")} label="komu?">
            <div data-help-id="to">
              <RecipientInput label="Komu:" chips={chips(state.to)} suggestions={suggest(state.to)} onAdd={(id) => edit({ to: [...state.to, id] })} onRemove={(id) => edit({ to: state.to.filter((x) => x !== id) })} />
            </div>
          </Highlight>
          <Highlight active={helpActive && problems.has("ccRelative")} label="kopie?">
            <div data-help-id="cc">
              <RecipientInput label="Kopie:" chips={chips(state.cc)} suggestions={suggest(state.cc)} onAdd={(id) => edit({ cc: [...state.cc, id] })} onRemove={(id) => edit({ cc: state.cc.filter((x) => x !== id) })} />
            </div>
          </Highlight>
          <Highlight active={helpActive && problems.has("idInSubject")} label="rodné číslo?">
            <TextInput data-help-id="subject" label="Předmět:" value={state.subject} disabled={disabled || state.sent} onChange={(subject) => edit({ subject })} />
          </Highlight>
          <p className="rounded border border-slate-300 bg-slate-50 p-3 text-base">{v.body}</p>
          <Highlight active={helpActive && problems.has("wrongAttachment")} label="příloha?">
            <div data-help-id="attachments" className="flex min-h-12 flex-wrap items-center gap-2 rounded border-2 border-slate-400 p-1">
              <span className="px-1 text-sm font-medium">Přílohy:</span>
              {state.attachments.map((id) => (
                <span key={id} data-help-id={"att-" + id}>
                  <AttachmentChip name={v.files.find((f) => f.id === id)!.name} onRemove={() => edit({ attachments: state.attachments.filter((x) => x !== id) })} />
                </span>
              ))}
              <PcButton disabled={disabled || state.sent} onClick={() => edit({ pickerOpen: true })}>
                Připojit
              </PcButton>
            </div>
          </Highlight>
          <Highlight active={helpActive && problems.has("notEncrypted")} label="šifrovat">
            <Toggle data-help-id="encrypt" label="🔒 Šifrovat zprávu" checked={state.encrypted} disabled={disabled || state.sent} onChange={(encrypted) => edit({ encrypted })} />
          </Highlight>
          <p className="text-sm text-slate-700">ℹ Osobní údaje pacientů posílejte mimo FN jen šifrovaně.</p>
          <div className="flex justify-end">
            <PcButton primary disabled={disabled || state.sent || state.to.length === 0} onClick={send}>
              Odeslat
            </PcButton>
          </div>
        </div>
      </Window>
      <FilePicker
        open={state.pickerOpen}
        title="Připojit soubor"
        files={v.files.map((f) => ({ id: f.id, name: f.name, kind: f.name.endsWith(".pdf") ? "pdf" : "xlsx" }))}
        onPick={(id) => setState((s) => ({ ...s, pickerOpen: false, attachments: s.attachments.includes(id) ? s.attachments : [...s.attachments, id] }))}
        onCancel={() => setState((s) => ({ ...s, pickerOpen: false }))}
      />
      <SuccessFlash show={state.sent} text="Odesláno" />
    </Screen>
  );
}
