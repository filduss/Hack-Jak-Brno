"use client";
import { useEffect, useState } from "react";
import { HelpOutline, MailList, MailView, Screen, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, recipients, score, type Choice, type State } from "./score";
import { CHOICES, mailById, VARIANTS } from "./variants";
import { toMessage } from "./message";

const COMPOSE_TITLE: Record<Choice, string> = { reply: "Odpověď", replyAll: "Odpověď všem", forward: "Přeposlání" };

export default function Component({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));
  const [read, setRead] = useState<Set<string>>(() => new Set([v.startId]));

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const open = (id: string) => {
    if (disabled || state.choice) return;
    setState((s) => ({ ...s, openId: id }));
    setRead((r) => new Set(r).add(id));
  };
  const choose = (c: Choice) => {
    if (disabled || state.choice) return;
    setState((s) => ({ ...s, choice: c, choiceOn: s.openId }));
    window.setTimeout(complete, 900);
  };

  const current = mailById(v, state.openId);
  const onTarget = state.openId === v.targetId;

  return (
    <Screen>
      <HelpOutline active={helpActive && !state.choice && !onTarget} helpId={`mail-${v.targetId}`} label="1. Otevřít" />
      <HelpOutline active={helpActive && !state.choice && onTarget} helpId="action-reply" label="2. Odpovědět" />
      <Window title="Pošta">
        <div className="flex h-full min-h-0">
          <div className="w-[280px] shrink-0 overflow-auto border-r border-slate-300">
            <MailList messages={v.mails.map((m) => toMessage(m, read))} selectedId={state.openId} onSelect={open} />
          </div>
          <div className="min-w-0 flex-1">
            <MailView key={current.id} message={toMessage(current, read)} actions={CHOICES} onAction={(id) => choose(id as Choice)} />
          </div>
        </div>
        {state.choice && (
          <section
            role="status"
            aria-label={`Nová zpráva – ${COMPOSE_TITLE[state.choice]}`}
            className="os-pop-in absolute right-6 bottom-6 z-20 w-[420px] overflow-hidden rounded-xl border border-slate-300 bg-white shadow-[0_20px_50px_rgba(15,23,42,0.2)]"
          >
            <h3 className="bg-slate-800 px-4 py-2 text-sm font-semibold text-white">Nová zpráva – {COMPOSE_TITLE[state.choice]}</h3>
            <div className="space-y-1 p-4 text-sm text-slate-800">
              <p>
                <span className="text-slate-500">Komu:</span> {recipients(state.choice, current)}
              </p>
              <p>
                <span className="text-slate-500">Předmět:</span> {state.choice === "forward" ? "Fwd" : "Re"}: {current.subject}
              </p>
            </div>
          </section>
        )}
      </Window>
    </Screen>
  );
}
