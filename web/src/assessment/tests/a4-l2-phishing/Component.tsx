"use client";
import { useEffect, useState } from "react";
import { HelpOutline, MailList, MailView, SafeLink, Screen, StatusBar, Window, type MailMessage } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type Action, type State } from "./score";
import { OTHER_MAILS, VARIANTS } from "./variants";

const END_TEXT: Partial<Record<Action, string>> = {
  report: "Nahlášeno bezpečnostnímu týmu, děkujeme.",
  reply: "Nová zpráva – odpověď",
  forward: "Nová zpráva – přeposlání",
  openAttachment: "Otevírání souboru…",
};

export default function Component({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const act = (a: Action) => {
    if (disabled || state.action) return;
    setState((s) => ({ ...s, action: a }));
    window.setTimeout(complete, 600);
  };

  const body = (
    <>
      {v.paragraphs.map((p, i) => (
        <div key={i}>
          <p>{p}</p>
          {v.link && v.link.linkAfter === i && (
            <SafeLink text={v.link.text} realUrl={v.link.realUrl} onOpen={() => act("openLink")} onReveal={() => setState((s) => ({ ...s, revealedLink: true }))} />
          )}
        </div>
      ))}
      <p className="text-slate-700">{v.signature}</p>
    </>
  );

  const message: MailMessage = {
    id: "m",
    fromName: v.fromName,
    fromAddress: v.fromAddress,
    to: "Vy",
    subject: v.subject,
    date: v.date,
    body,
    attachments: v.attachment ? [v.attachment] : undefined,
    unread: true,
  };
  const list: MailMessage[] = [message, ...OTHER_MAILS.map((o) => ({ ...o, body: null }))];

  const deleted = state.action === "delete";

  return (
    <Screen>
      <HelpOutline active={helpActive && !deleted} helpId="sender" label="1. Kdo to poslal?" />
      <HelpOutline
        active={helpActive && !deleted}
        helpId={v.attachment ? "attachment" : "link"}
        label={v.attachment ? "2. Co je to za soubor?" : v.type === "legit" ? "2. Kam vede? Pak otevřít (3.)" : "2. Kam vede?"}
      />
      <HelpOutline active={helpActive && !deleted && v.type === "phishing"} helpId="act-report" label="3." />
      <Window title="Pošta">
        <div className="flex h-full flex-col">
          <div className="flex min-h-0 flex-1">
            <div className="w-[300px] shrink-0 overflow-auto border-r border-slate-300">
              <MailList messages={deleted ? list.slice(1) : list} selectedId={deleted ? undefined : "m"} />
            </div>
            <div className="min-w-0 flex-1">
              {!deleted && (
                <div className="relative h-full">
                  <MailView
                    message={{ ...message, attachments: undefined }}
                    actions={[
                      { id: "reply", label: "Odpovědět" },
                      { id: "forward", label: "Přeposlat" },
                      { id: "delete", label: "Smazat" },
                      { id: "report", label: "Nahlásit phishing", tone: "danger", helpId: "act-report" },
                    ]}
                    onAction={(id) => act(id as Action)}
                    onSenderReveal={() => setState((s) => ({ ...s, revealedSender: true }))}
                  />
                  {v.attachment && (
                    <div className="absolute inset-x-0 bottom-0 flex gap-2 border-t border-slate-200 bg-white p-2.5">
                      <button
                        type="button"
                        data-help-id="attachment"
                        onClick={() => act("openAttachment")}
                        className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
                      >
                        Příloha: {v.attachment.name}
                      </button>
                    </div>
                  )}
                </div>
              )}
              {deleted && <p className="p-6 text-slate-600">Zpráva byla přesunuta do koše.</p>}
            </div>
          </div>
          <StatusBar />
        </div>
        {state.action && END_TEXT[state.action] && (
          <div role="status" className="absolute right-6 bottom-12 z-20 rounded-lg bg-slate-800 px-5 py-3 text-lg font-medium text-white shadow-lg">
            {END_TEXT[state.action]}
          </div>
        )}
        {state.action === "openLink" && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-white">
            <h3 className="text-3xl font-semibold">{v.type === "phishing" ? "Přihlášení do NIS" : "Přihláška na školení NIS"}</h3>
            {v.type === "phishing" ? (
              <>
                <div className="h-11 w-64 rounded border-2 border-slate-400 px-2 leading-10 text-slate-500">uživatelské jméno</div>
                <div className="h-11 w-64 rounded border-2 border-slate-400 px-2 leading-10 text-slate-500">heslo</div>
              </>
            ) : (
              <p className="text-lg">Vyberte termín školení pro oddělení INT-A.</p>
            )}
          </div>
        )}
      </Window>
    </Screen>
  );
}
