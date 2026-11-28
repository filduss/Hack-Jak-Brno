"use client";
// Stage 1 "Warm-Up": walks the Steps one after another. When a Step is done it stays on screen,
// locked, for RESULT_PAUSE_MS so the user sees the result of what they did, then the next Step
// opens. If a Step is not done within its helpAfterMs, the orange "Nápověda" button on the left expands; a click (any time)
// shows the hint with "Přeskočit krok". Not scored, not stored (docs/notes/2026-11-28-1043-jakub-stage1-warmup.md).
import { useCallback, useEffect, useState } from "react";
import { RESULT_PAUSE_MS } from "../../config";
import { StageLayout } from "../StageLayout";
import { STAGE1_STEPS, type StepDef } from "./steps";

/** onFinish: hand over to the next Stage after the last Step; without it a "Hotovo" screen shows. */
export function Stage1({ onFinish }: { onFinish?: () => void }) {
  const [index, setIndex] = useState(0);
  const total = STAGE1_STEPS.length;
  const next = useCallback(() => {
    if (index + 1 >= total && onFinish) onFinish();
    else setIndex(index + 1);
  }, [index, total, onFinish]);

  if (index >= total) {
    return <StageLayout progress={{ kind: "steps", step: total, total }} title="Hotovo. První část máte za sebou." hint="Děkujeme." />;
  }
  // key: each Step starts with fresh done/help state and timers.
  return <StepRun key={index} step={STAGE1_STEPS[index]} index={index} total={total} onNext={next} />;
}

function StepRun({ step, index, total, onNext }: { step: StepDef; index: number; total: number; onNext: () => void }) {
  const [done, setDone] = useState(false);
  const [helpOffered, setHelpOffered] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const onDone = useCallback(() => setDone(true), []);

  useEffect(() => {
    if (done) return;
    const t = window.setTimeout(() => setHelpOffered(true), step.helpAfterMs);
    return () => window.clearTimeout(t);
  }, [done, step.helpAfterMs]);

  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(onNext, RESULT_PAUSE_MS);
    return () => window.clearTimeout(t);
  }, [done, onNext]);

  const Step = step.component;
  return (
    <StageLayout
      progress={{ kind: "steps", step: done ? index + 1 : index, total }}
      title={step.title}
      hint={step.hint}
      feedback={done ? { text: "Výborně", tone: "done" } : undefined}
      help={{ text: step.help, offered: helpOffered, open: helpOpen, onOpen: () => setHelpOpen(true), onSkip: onNext }}
      locked={done}
    >
      <Step onDone={onDone} />
    </StageLayout>
  );
}
