"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, BottomBar, MailListMobile, MailRead, MobileApp, Toast } from "../../mock-mobile";
import { HelpOutline, Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, recipients, score, type Choice, type State } from "./score";
import { CHOICES, mailById, VARIANTS } from "./variants";
import { toMessage } from "./message";

export default function MobileComponent({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));
  const [read, setRead] = useState<Set<string>>(() => new Set([v.startId]));
  const [listOpen, setListOpen] = useState(false);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const open = (id: string) => {
    if (disabled || state.choice) return;
    setState((s) => ({ ...s, openId: id }));
    setRead((r) => new Set(r).add(id));
    setListOpen(false);
  };
  const choose = (c: Choice) => {
    if (disabled || state.choice) return;
    setState((s) => ({ ...s, choice: c, choiceOn: s.openId }));
    window.setTimeout(complete, 900);
  };

  const current = mailById(v, state.openId);
  const onTarget = state.openId === v.targetId;
  const help = helpActive && !state.choice;

  return (
    <MobileApp>
      {listOpen ? (
        <>
          <HelpOutline active={help} helpId={`mail-${v.targetId}`} label="Otevřít" />
          <AppBar title="Pošta" subtitle="Doručené" />
          <AppBody>
            <MailListMobile messages={v.mails.map((m) => toMessage(m, read))} onSelect={open} />
          </AppBody>
        </>
      ) : (
        <>
          <HelpOutline active={help && !onTarget} helpId="mail-bar" label="1. Zpět na seznam" />
          <AppBar title="Pošta" subtitle="Doručená zpráva" onBack={() => setListOpen(true)} helpId="mail-bar" />
          <MailRead
            key={current.id}
            message={toMessage(current, read)}
            footer={
              <BottomBar>
                <div className="grid grid-cols-3 gap-1.5">
                  {CHOICES.map((c) => (
                    <Highlight key={c.id} active={help && onTarget && c.id === "reply"} label="Sem">
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => choose(c.id)}
                        className="flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-2 text-xs font-medium text-slate-900 active:bg-slate-100"
                      >
                        {c.label}
                      </button>
                    </Highlight>
                  ))}
                </div>
              </BottomBar>
            }
          />
        </>
      )}
      <Toast show={!!state.choice} text={state.choice ? `Nová zpráva pro: ${recipients(state.choice, current)}` : ""} />
    </MobileApp>
  );
}
