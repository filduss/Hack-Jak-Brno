"use client";
// Stage 1 "Warm-Up": walks the Steps one after another. When a Step is done it stays on screen,
// locked, for RESULT_PAUSE_MS so the user sees the result of what they did, then the next Step
// opens. If a Step is not done within its helpAfterMs, a help banner with "Přeskočit krok" fades
// in. Not scored, not stored (docs/notes/2026-11-28-1043-jakub-stage1-warmup.md).
import { useCallback, useEffect, useState } from "react";
import { StageLayout } from "../StageLayout";
import { STAGE1_STEPS, type StepDef } from "./steps";

const RESULT_PAUSE_MS = 1200;

export function Stage1() {
  const [index, setIndex] = useState(0);
  const total = STAGE1_STEPS.length;
  const next = useCallback(() => setIndex((i) => i + 1), []);

  if (index >= total) {
    return <StageLayout step={total} total={total} title="Hotovo. První část máte za sebou." hint="Děkujeme." />;
  }
  // key: each Step starts with fresh done/help state and timers.
  return <StepRun key={index} step={STAGE1_STEPS[index]} index={index} total={total} onNext={next} />;
}

function StepRun({ step, index, total, onNext }: { step: StepDef; index: number; total: number; onNext: () => void }) {
  const [done, setDone] = useState(false);
  const [helpShown, setHelpShown] = useState(false);
  const onDone = useCallback(() => setDone(true), []);

  useEffect(() => {
    if (done) return;
    const t = window.setTimeout(() => setHelpShown(true), step.helpAfterMs);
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
      step={done ? index + 1 : index}
      total={total}
      title={step.title}
      hint={step.hint}
      feedback={done ? "Výborně" : undefined}
      help={helpShown && !done ? { text: step.help, onSkip: onNext } : undefined}
      locked={done}
    >
      <Step onDone={onDone} />
    </StageLayout>
  );
}
