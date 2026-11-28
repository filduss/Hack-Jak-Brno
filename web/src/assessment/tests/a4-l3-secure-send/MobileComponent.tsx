"use client";
import { useEffect, useState } from "react";
import {
  AppBar,
  AppBody,
  BottomBar,
  BottomSheet,
  Chip,
  FileRowMobile,
  ListRow,
  MobileApp,
  MobileInput,
  PrimaryButton,
  Section,
  SwitchRow,
} from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { initialState, problemsIn, score, type State } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));
  const [addrTarget, setAddrTarget] = useState<null | "to" | "cc">(null);

  useRetryUnlock(attempt, () => setState((s) => ({ ...s, sent: false, pickerOpen: false })));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const locked = disabled || state.sent;
  const problems = problemsIn(state, v);
  const edit = (patch: Partial<State>) => !locked && setState((s) => ({ ...s, ...patch }));

  const addrLabel = (id: string) => {
    const a = v.addressBook.find((x) => x.id === id)!;
    return a.label + (a.external ? " · mimo FN" : "");
  };

  const send = () => {
    if (locked || state.to.length === 0) return;
    setState((s) => ({ ...s, sent: true }));
    complete();
  };

  const pickedList = addrTarget === "to" ? state.to : state.cc;
  const availableAddrs = v.addressBook.filter((a) => !pickedList.includes(a.id));

  return (
    <MobileApp>
      <AppBar
        title="Nová zpráva"
        actions={
          <button
            type="button"
            disabled={locked || state.to.length === 0}
            onClick={send}
            className="min-h-11 rounded-xl px-3 text-sm font-semibold text-sky-700 active:bg-slate-100 disabled:opacity-40"
          >
            Odeslat
          </button>
        }
      />

      <AppBody>
        <Section title="Adresáti">
          <Highlight active={helpActive && problems.has("badRecipient")} label="komu?" badgeSide="right">
            <div className="space-y-2 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Komu</span>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => setAddrTarget("to")}
                  className="inline-flex min-h-11 items-center rounded-full border border-slate-300 bg-slate-50 px-3.5 text-sm font-medium text-slate-800 active:bg-slate-100"
                >
                  Přidat
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {state.to.map((id) => (
                  <Chip key={id} label={addrLabel(id)} disabled={locked} onRemove={() => edit({ to: state.to.filter((x) => x !== id) })} />
                ))}
                {state.to.length === 0 && <span className="text-sm text-slate-500">Vyberte adresáta…</span>}
              </div>
            </div>
          </Highlight>

          <Highlight active={helpActive && problems.has("ccRelative")} label="kopie?" badgeSide="right">
            <div className="space-y-2 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Kopie</span>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => setAddrTarget("cc")}
                  className="inline-flex min-h-11 items-center rounded-full border border-slate-300 bg-slate-50 px-3.5 text-sm font-medium text-slate-800 active:bg-slate-100"
                >
                  Přidat
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {state.cc.map((id) => (
                  <Chip key={id} label={addrLabel(id)} disabled={locked} onRemove={() => edit({ cc: state.cc.filter((x) => x !== id) })} />
                ))}
                {state.cc.length === 0 && <span className="text-sm text-slate-500">Žádná kopie</span>}
              </div>
            </div>
          </Highlight>
        </Section>

        <Section title="Zpráva">
          <div className="space-y-3 p-4">
            <Highlight active={helpActive && problems.has("idInSubject")} label="rodné číslo?" badgeSide="right">
              <MobileInput label="Předmět" value={state.subject} disabled={locked} onChange={(e) => edit({ subject: e.target.value })} />
            </Highlight>
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-base leading-relaxed text-slate-900">{v.body}</p>
          </div>
        </Section>

        <Section title="Přílohy a zabezpečení">
          <Highlight active={helpActive && problems.has("wrongAttachment")} label="příloha?" badgeSide="right">
            <div className="space-y-2 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Přílohy</span>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => edit({ pickerOpen: true })}
                  className="inline-flex min-h-11 items-center rounded-full border border-slate-300 bg-slate-50 px-3.5 text-sm font-medium text-slate-800 active:bg-slate-100"
                >
                  Připojit
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {state.attachments.map((id) => (
                  <Chip
                    key={id}
                    label={v.files.find((f) => f.id === id)!.name}
                    disabled={locked}
                    onRemove={() => edit({ attachments: state.attachments.filter((x) => x !== id) })}
                  />
                ))}
              </div>
            </div>
          </Highlight>

          <Highlight active={helpActive && problems.has("notEncrypted")} label="šifrovat" badgeSide="right">
            <SwitchRow
              label="Šifrovat zprávu"
              description="Osobní údaje mimo FN posílejte jen šifrovaně."
              checked={state.encrypted}
              disabled={locked}
              onChange={(encrypted) => edit({ encrypted })}
            />
          </Highlight>
        </Section>
      </AppBody>

      <BottomBar>
        <PrimaryButton disabled={locked || state.to.length === 0} onClick={send}>
          Odeslat zprávu
        </PrimaryButton>
      </BottomBar>

      <BottomSheet open={addrTarget !== null} title={addrTarget === "to" ? "Přidat do Komu" : "Přidat do Kopie"} onClose={() => setAddrTarget(null)}>
        <div className="divide-y divide-slate-200">
          {availableAddrs.map((a) => (
            <ListRow
              key={a.id}
              title={a.label}
              subtitle={a.external ? "Mimo nemocnici (FN)" : "Zaměstnanec FN"}
              onClick={() => {
                if (!addrTarget) return;
                edit(addrTarget === "to" ? { to: [...state.to, a.id] } : { cc: [...state.cc, a.id] });
                setAddrTarget(null);
              }}
            />
          ))}
        </div>
      </BottomSheet>

      <BottomSheet open={state.pickerOpen} title="Připojit soubor" onClose={() => edit({ pickerOpen: false })}>
        <div className="divide-y divide-slate-200">
          {v.files.map((f) => (
            <FileRowMobile
              key={f.id}
              name={f.name}
              kind={f.name.endsWith(".pdf") ? "pdf" : "xlsx"}
              onClick={() =>
                setState((s) => ({
                  ...s,
                  pickerOpen: false,
                  attachments: s.attachments.includes(f.id) ? s.attachments : [...s.attachments, f.id],
                }))
              }
            />
          ))}
        </div>
      </BottomSheet>
    </MobileApp>
  );
}
