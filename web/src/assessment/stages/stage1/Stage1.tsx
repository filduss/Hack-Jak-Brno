"use client";
// Stage 1 "Warm-Up": walks the Steps one after another. When a Step is done it stays on screen,
// locked, for RESULT_PAUSE_MS so the user sees the result of what they did, then the next Step
// opens. If a Step is not done within its helpAfterMs, the orange "Nápověda" button expands;
// a click (any time) shows the hint with "Přeskočit krok". Not scored, not stored.
import { useCallback, useEffect, useState } from "react";
import { RESULT_PAUSE_MS } from "../../config";
import type { Layout } from "../../test-types";
import { MobileStageLayout } from "../MobileStageLayout";
import { StageLayout } from "../StageLayout";
import { STAGE1_STEPS, type StepDef } from "./steps";

/** onFinish: hand over to the next Stage after the last Step; without it a "Hotovo" screen shows. */
export function Stage1({ layout = "desktop", onFinish }: { layout?: Layout; onFinish?: () => void }) {
  const [index, setIndex] = useState(0);
  const total = STAGE1_STEPS.length;
  const next = useCallback(() => {
    if (index + 1 >= total && onFinish) onFinish();
    else setIndex(index + 1);
  }, [index, total, onFinish]);

  if (index >= total) {
    if (layout === "mobile") {
      return <MobileStageLayout progress={{ kind: "steps", step: total, total }} title="Hotovo. První část máte za sebou." hint="Děkujeme." />;
    }
    return <StageLayout progress={{ kind: "steps", step: total, total }} title="Hotovo. První část máte za sebou." hint="Děkujeme." />;
  }
  // key: each Step starts with fresh done/help state and timers.
  return <StepRun key={index} step={STAGE1_STEPS[index]} index={index} total={total} layout={layout} onNext={next} />;
}

function StepRun({
  step,
  index,
  total,
  layout,
  onNext,
}: {
  step: StepDef;
  index: number;
  total: number;
  layout: Layout;
  onNext: () => void;
}) {
  const [done, setDone] = useState(false);
  const [helpOffered, setHelpOffered] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpActive, setHelpActive] = useState(false);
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
  const progress = { kind: "steps" as const, step: done ? index + 1 : index, total };
  const title = layout === "mobile" ? (step.titleMobile ?? step.title) : step.title;
  const hint = layout === "mobile" ? (step.hintMobile ?? step.hint) : step.hint;
  const helpText = layout === "mobile" ? (step.helpMobile ?? step.help) : step.help;
  const feedback = done ? { text: "Výborně", tone: "done" as const } : undefined;
  const help = {
    text: helpText,
    offered: helpOffered,
    open: helpOpen,
    active: helpActive,
    onOpen: () => {
      setHelpActive(true);
      setHelpOpen(true);
    },
    onClose: () => setHelpOpen(false),
    onSkip: onNext,
  };

  if (layout === "mobile") {
    return (
      <MobileStageLayout progress={progress} title={title} hint={hint} feedback={feedback} help={help} locked={done}>
        <div className="flex size-full items-center justify-center overflow-y-auto p-4">
          <Step onDone={onDone} />
        </div>
      </MobileStageLayout>
    );
  }

  return (
    <StageLayout progress={progress} title={title} hint={hint} feedback={feedback} help={help} locked={done}>
      <Step onDone={onDone} />
    </StageLayout>
  );
}
