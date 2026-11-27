"use client";
import { useEffect, useState } from "react";
import { ChatLayout, ChatMessage, Composer, FilePicker, HelpOutline, Screen, Window, type PickerFile } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type State } from "./score";
import { VARIANTS } from "./variants";

export default function Component({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const attachedFiles = state.attached.map((id) => v.files.find((f) => f.id === id)!);
  const pickerFiles: PickerFile[] = v.files.map((f) => ({ id: f.id, name: f.name, kind: f.kind, date: f.date, helpId: "file-" + f.role }));
  const correct = v.files.find((f) => f.role === "correct")!;
  const hasCorrect = state.attached[0] === correct.id;
  const canSend = state.text.trim() !== "" || state.attached.length > 0;

  const send = () => {
    if (disabled || state.sent || !canSend) return;
    setState((s) => ({ ...s, sent: true, sentAttached: s.attached, sentText: s.text, attached: [], text: "" }));
    window.setTimeout(complete, 400);
  };

  const sentFile = state.sentAttached[0] ? v.files.find((f) => f.id === state.sentAttached[0]) : undefined;

  // Help shows the next step only.
  const helpStep = !helpActive ? 0 : hasCorrect ? 3 : state.pickerOpen ? 2 : 1;

  return (
    <Screen>
      <Window title="Zprávy" icon="💬" x={40} y={30} width={880} height={500}>
        <ChatLayout conversations={v.conversations.map((c) => ({ id: c, name: c }))} activeId={v.conversations[0]}>
          <div className="flex-1 overflow-auto p-3">
            <ChatMessage from={v.requester} time="10:40" text={v.earlier} />
            <ChatMessage from={v.requester} time="10:42" text={v.request} />
            {state.sent && <ChatMessage mine from="Já" time="10:43" text={state.sentText || undefined} attachment={sentFile?.name} />}
          </div>
          <Composer
            value={state.text}
            onChange={(text) => setState((s) => ({ ...s, text }))}
            attachments={attachedFiles.map((f) => ({ id: f.id, name: f.name }))}
            onAttachClick={() => !disabled && !state.sent && setState((s) => ({ ...s, pickerOpen: true }))}
            onRemoveAttachment={(id) => setState((s) => ({ ...s, attached: s.attached.filter((a) => a !== id) }))}
            onSend={send}
            sendDisabled={!canSend || state.sent}
            attachHelpId="attach"
            sendHelpId="send"
            disabled={disabled}
          />
        </ChatLayout>
      </Window>
      <HelpOutline active={helpStep === 1} helpId="attach" label="1." />
      <HelpOutline active={helpStep === 3} helpId="send" label="3." />
      <FilePicker
        open={state.pickerOpen}
        files={pickerFiles}
        title="Vyberte soubor k odeslání"
        onPick={(id) => setState((s) => ({ ...s, attached: [id], pickerOpen: false }))}
        onCancel={() => setState((s) => ({ ...s, pickerOpen: false }))}
      />
      <HelpOutline active={helpStep === 2} helpId="file-correct" label="2." />
    </Screen>
  );
}
