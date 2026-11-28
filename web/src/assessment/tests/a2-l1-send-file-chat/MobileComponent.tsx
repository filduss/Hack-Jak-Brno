"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, BottomBar, BottomSheet, ChatBubble, ChatComposer, ChatThread, FileRowMobile, MobileApp, PrimaryButton } from "../../mock-mobile";
import { HelpOutline } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type State } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const attachedFiles = state.attached.map((id) => v.files.find((f) => f.id === id)!);
  const correct = v.files.find((f) => f.role === "correct")!;
  const hasCorrect = state.attached[0] === correct.id;
  const canSend = state.text.trim() !== "" || state.attached.length > 0;

  const send = () => {
    if (disabled || state.sent || !canSend) return;
    setState((s) => ({ ...s, sent: true, sentAttached: s.attached, sentText: s.text, attached: [], text: "" }));
    window.setTimeout(complete, 400);
  };

  const sentFile = state.sentAttached[0] ? v.files.find((f) => f.id === state.sentAttached[0]) : undefined;
  const helpStep = !helpActive ? 0 : hasCorrect ? 3 : state.pickerOpen ? 2 : 1;

  return (
    <MobileApp>
      <AppBar title={v.requester} subtitle="Zprávy" onBack={() => {}} />
      <AppBody>
        <ChatThread>
          <ChatBubble from={v.requester} time="10:40" text={v.earlier} />
          <ChatBubble from={v.requester} time="10:42" text={v.request} />
          {state.sent && <ChatBubble mine from="Já" time="10:43" text={state.sentText || undefined} attachment={sentFile?.name} />}
        </ChatThread>
      </AppBody>
      <ChatComposer
        value={state.text}
        onChange={(text) => setState((s) => ({ ...s, text }))}
        attachments={attachedFiles.map((f) => ({ id: f.id, name: f.name }))}
        onAttachClick={() => {
          if (disabled || state.sent) return;
          setSelectedFile(state.attached[0] ?? null);
          setState((s) => ({ ...s, pickerOpen: true }));
        }}
        onRemoveAttachment={(id) => setState((s) => ({ ...s, attached: s.attached.filter((a) => a !== id) }))}
        onSend={send}
        sendDisabled={!canSend || state.sent}
        attachHelpId="attach"
        sendHelpId="send"
        disabled={disabled}
      />

      <BottomSheet
        open={state.pickerOpen}
        title="Připojit soubor"
        onClose={() => setState((s) => ({ ...s, pickerOpen: false }))}
      >
        <div className="divide-y divide-slate-200">
          {v.files.map((f) => {
            const picked = selectedFile === f.id;
            return (
              <FileRowMobile
                key={f.id}
                name={f.name}
                kind={f.kind}
                meta={f.date}
                selected={picked}
                helpId={`file-${f.role}`}
                onClick={() => setSelectedFile(f.id)}
                trailing={picked ? <span className="text-sm font-bold text-sky-700">✓</span> : undefined}
              />
            );
          })}
        </div>
        <BottomBar>
          <PrimaryButton
            disabled={!selectedFile}
            onClick={() => {
              if (!selectedFile) return;
              setState((s) => ({ ...s, attached: [selectedFile], pickerOpen: false }));
            }}
          >
            Připojit
          </PrimaryButton>
        </BottomBar>
      </BottomSheet>

      <HelpOutline active={helpStep === 1} helpId="attach" label="1." />
      <HelpOutline active={helpStep === 2} helpId="file-correct" label="2." />
      <HelpOutline active={helpStep === 3} helpId="send" label="3." />
    </MobileApp>
  );
}
