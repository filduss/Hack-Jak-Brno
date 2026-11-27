"use client";
import { useEffect, useRef, useState } from "react";
import type { TestComponentProps } from "../../test-types";
import { DragDropProvider, Draggable, DropZone, Highlight, HelpPointer, TextInput } from "../../mock-os";
import { VARIANTS } from "./variants";
import { initialState, score, type State } from "./score";

const STEP_TEXT = ["Klepněte na zelené tlačítko ZDE.", "Přesuňte kolečko do čtverce."];

export default function Component({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [typed, setTyped] = useState("");
  const [tick, setTick] = useState(false); // big ✓ between steps
  const [retry, setRetry] = useState(false);
  const t0 = useRef(0);

  useEffect(() => {
    t0.current = performance.now();
  }, []);
  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const advance = () => {
    setState((s) => ({
      ...s,
      stepsDone: Math.min(3, s.stepsDone + 1) as State["stepsDone"],
      stepTimesMs: [...s.stepTimesMs, Math.round(performance.now() - t0.current)],
    }));
    setTick(true);
    window.setTimeout(() => setTick(false), 400);
  };

  const submitNumber = () => {
    if (disabled) return;
    if (typed.replace(/\s/g, "") === v.number) {
      advance();
      complete();
    } else {
      setState((s) => ({ ...s, wrongNumberAttempts: s.wrongNumberAttempts + 1 }));
      setTyped("");
      setRetry(true);
    }
  };

  const step = state.stepsDone;
  const instruction = step < 2 ? STEP_TEXT[step] : `Napište číslo ${v.number} a stiskněte OK.`;

  return (
    <div
      className="absolute inset-0 bg-slate-50"
      onPointerDownCapture={(e) => setState((s) => (s.modality ? s : { ...s, modality: e.pointerType === "touch" ? "touch" : "mouse" }))}
      onKeyDownCapture={() => setState((s) => (s.modality ? s : { ...s, modality: "keyboard" }))}
    >
      <p className="absolute inset-x-0 top-6 text-center text-2xl text-slate-600">Krok {Math.min(step + 1, 3)} ze 3</p>
      <p className="absolute inset-x-0 top-16 text-center text-3xl font-bold">{instruction}</p>

      {tick ? (
        <div role="status" className="absolute inset-0 flex items-center justify-center pt-24 text-[160px] text-emerald-600">
          ✓
        </div>
      ) : step === 0 ? (
        <div className="absolute h-40 w-40" style={{ left: v.button.x, top: v.button.y }}>
          <Highlight active={helpActive} label="Klepněte sem" className="h-40 w-40">
            <button
              type="button"
              data-help-id="btn"
              disabled={disabled}
              onClick={advance}
              className="h-40 w-40 rounded-2xl bg-green-700 text-3xl font-bold text-white"
            >
              ZDE
            </button>
          </Highlight>
        </div>
      ) : step === 1 ? (
        <DragDropProvider disabled={disabled} onDrop={(item, zone) => item === "circle" && zone === "square" && advance()}>
          <div className="absolute" style={{ left: v.circle.x, top: v.circle.y }}>
            <Draggable id="circle" data-help-id="circle">
              <div className="size-[100px] rounded-full border-8 border-sky-800 bg-sky-400" />
            </Draggable>
          </div>
          <div className="absolute" style={{ left: v.square.x, top: v.square.y }}>
            <DropZone id="square" data-help-id="square">
              <div className="flex size-[180px] items-center justify-center border-8 border-dashed border-slate-700 text-3xl font-bold">SEM</div>
            </DropZone>
          </div>
          <HelpPointer active={helpActive} fromHelpId="circle" toHelpId="square" label="Přetáhněte" />
        </DragDropProvider>
      ) : (
        <div className="absolute inset-x-0 top-40 flex flex-col items-center gap-6">
          <p className="text-[64px] font-bold tracking-[0.3em]">{v.number}</p>
          <Highlight active={helpActive && typed.replace(/\s/g, "").length < 3} label="Napište číslo">
            <TextInput
              data-help-id="input"
              value={typed}
              inputMode="numeric"
              autoFocus
              disabled={disabled}
              onChange={(t) => {
                setTyped(t);
                setRetry(false);
              }}
              onEnter={submitNumber}
              className="w-60 text-center !text-[40px]"
            />
          </Highlight>
          <Highlight active={helpActive && typed.replace(/\s/g, "").length >= 3} label="Stiskněte OK">
            <button type="button" data-help-id="ok" disabled={disabled} onClick={submitNumber} className="min-h-[100px] w-60 rounded-2xl bg-green-700 text-4xl font-bold text-white">
              OK
            </button>
          </Highlight>
          {retry && <p className="text-2xl text-red-700">Zkuste to prosím znovu.</p>}
        </div>
      )}
    </div>
  );
}
