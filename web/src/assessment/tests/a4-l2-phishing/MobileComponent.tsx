"use client";
import { useEffect, useState } from "react";
import {
  ActionSheet,
  AppBar,
  BottomBar,
  BottomSheet,
  FlagIcon,
  MailRead,
  MobileApp,
  MoreIcon,
  PrimaryButton,
  Toast,
} from "../../mock-mobile";
import { HelpOutline, Highlight, type MailMessage } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type Action, type State } from "./score";
import { VARIANTS } from "./variants";

const END_TEXT: Partial<Record<Action, string>> = {
  report: "Nahlášeno bezpečnostnímu týmu, děkujeme.",
  reply: "Nová zpráva – odpověď",
  forward: "Nová zpráva – přeposlání",
  openAttachment: "Otevírání souboru…",
};

export default function MobileComponent({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [linkOpen, setLinkOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const act = (a: Action) => {
    if (disabled || state.action) return;
    setState((s) => ({ ...s, action: a }));
    window.setTimeout(complete, 600);
  };

  const deleted = state.action === "delete";
  const body = (
    <>
      {v.paragraphs.map((p, i) => (
        <div key={i} className="space-y-2">
          <p>{p}</p>
          {v.link && v.link.linkAfter === i && (
            <button
              type="button"
              data-help-id="link"
              disabled={disabled}
              onClick={() => {
                setState((s) => ({ ...s, revealedLink: true }));
                setLinkOpen(true);
              }}
              className="inline-flex min-h-11 items-center rounded text-left font-medium text-sky-800 underline active:bg-sky-50"
            >
              {v.link.text}
            </button>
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

  return (
    <MobileApp>
      <HelpOutline active={helpActive && !deleted && !moreOpen} helpId="sender" label="1. Kdo to poslal?" />
      <HelpOutline
        active={helpActive && !deleted && !moreOpen}
        helpId={v.attachment ? "attachment" : "link"}
        label={v.attachment ? "2. Co je to za soubor?" : v.type === "legit" ? "2. Kam vede? Pak otevřít" : "2. Kam vede?"}
      />
      <HelpOutline active={helpActive && moreOpen && v.type === "phishing"} helpId="act-report" label="Klepněte" />

      {state.action === "openLink" ? (
        <>
          <AppBar title="Prohlížeč" subtitle={v.link?.realUrl} />
          <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-white p-6 text-center">
            <h3 className="text-2xl font-semibold text-slate-900">
              {v.type === "phishing" ? "Přihlášení do NIS" : "Přihláška na školení NIS"}
            </h3>
            {v.type === "phishing" ? (
              <>
                <div className="flex h-11 w-full max-w-64 items-center rounded-lg border-2 border-slate-400 px-3 text-slate-500">
                  uživatelské jméno
                </div>
                <div className="flex h-11 w-full max-w-64 items-center rounded-lg border-2 border-slate-400 px-3 text-slate-500">
                  heslo
                </div>
              </>
            ) : (
              <p className="text-base text-slate-700">Vyberte termín školení pro oddělení INT-A.</p>
            )}
          </div>
        </>
      ) : (
        <>
          <AppBar title="Pošta" subtitle="Doručená zpráva" />
          {deleted ? (
            <div className="flex flex-1 items-center justify-center p-6 text-center text-base text-slate-600">
              Zpráva byla přesunuta do koše.
            </div>
          ) : (
            <MailRead
              message={message}
              onSenderReveal={() => setState((s) => ({ ...s, revealedSender: true }))}
              onAttachmentClick={() => act("openAttachment")}
              footer={
                <BottomBar>
                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => act("reply")}
                      className="flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-2 text-xs font-medium text-slate-900 active:bg-slate-100"
                    >
                      Odpovědět
                    </button>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => act("forward")}
                      className="flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-2 text-xs font-medium text-slate-900 active:bg-slate-100"
                    >
                      Přeposlat
                    </button>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => act("delete")}
                      className="flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-2 text-xs font-medium text-slate-900 active:bg-slate-100"
                    >
                      Smazat
                    </button>
                    <Highlight active={helpActive && v.type === "phishing" && !moreOpen} label="3. Nahlásit" badgeSide="right">
                      <button
                        type="button"
                        aria-label="Další akce"
                        disabled={disabled}
                        onClick={() => setMoreOpen(true)}
                        className="flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-900 active:bg-slate-100"
                      >
                        <MoreIcon />
                      </button>
                    </Highlight>
                  </div>
                </BottomBar>
              }
            />
          )}
        </>
      )}

      <Toast show={!!(state.action && END_TEXT[state.action])} text={(state.action && END_TEXT[state.action]) ?? ""} />

      <BottomSheet open={linkOpen} title="Cíl odkazu" onClose={() => setLinkOpen(false)}>
        <div className="space-y-4 p-4">
          <div className="space-y-1">
            <p className="text-sm text-slate-600">Odkaz vede na adresu:</p>
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-sm break-all text-slate-900">
              {v.link?.realUrl}
            </p>
          </div>
          <div className="space-y-2">
            <PrimaryButton
              disabled={disabled}
              onClick={() => {
                setLinkOpen(false);
                act("openLink");
              }}
            >
              Otevřít odkaz
            </PrimaryButton>
            <PrimaryButton tone="secondary" onClick={() => setLinkOpen(false)}>
              Zavřít
            </PrimaryButton>
          </div>
        </div>
      </BottomSheet>

      <ActionSheet
        open={moreOpen}
        title="Další akce"
        actions={[
          {
            id: "report",
            label: "Nahlásit podvodný e-mail",
            icon: <FlagIcon className="size-5 text-red-700" />,
            helpId: "act-report",
          },
        ]}
        onAction={(id) => act(id as Action)}
        onClose={() => setMoreOpen(false)}
      />
    </MobileApp>
  );
}
