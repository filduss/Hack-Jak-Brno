"use client";
// The rounds (plans/round-tests/README.md D2): round 1 = level 1 of every area; each next round
// = next level, only in the areas passed in the round before. Before each round a short intro
// screen. Points stay hidden (TestFrame). Ends with onDone(all results in play order).
import { useState } from "react";
import { currentSlot, recordOutcome, startRounds, startsNewRound, type RoundsState } from "../../engine/rounds";
import { pickVariant } from "../../engine/variants";
import { TestFrame } from "../../shell/TestFrame";
import { testFor } from "../../tests/registry";
import type { Layout, Role, TestResult } from "../../test-types";
import { RoundIntro } from "./RoundIntro";

interface RoundRunnerProps {
  role: Role;
  seed: number; // random per attempt: picks each test's variant
  layout: Layout;
  disableLandscapeCheck?: boolean;
  onDone: (results: TestResult[]) => void;
  onDevTick?: Parameters<typeof TestFrame>[0]["onDevTick"]; // dev pages only
}

export function RoundRunner({ role, seed, layout, disableLandscapeCheck, onDone, onDevTick }: RoundRunnerProps) {
  const [rounds, setRounds] = useState<RoundsState>(startRounds);
  const [results, setResults] = useState<TestResult[]>([]);
  const [intro, setIntro] = useState(true);
  const [task, setTask] = useState(1); // position inside the current round, from 1

  const slot = currentSlot(rounds);
  if (!slot) return null; // finished: onDone was already called

  if (intro) return <RoundIntro round={rounds.round} onContinue={() => setIntro(false)} />;

  const def = testFor(slot.area, slot.level);
  const variant = pickVariant(def.id, def.variantCount, new Set(), seed);

  const onFinish = (r: TestResult) => {
    const all = [...results, r];
    const next = recordOutcome(rounds, r.outcome);
    if (next.finished) return onDone(all);
    setResults(all);
    if (startsNewRound(rounds, next)) {
      setIntro(true);
      setTask(1);
    } else setTask((t) => t + 1);
    setRounds(next);
  };

  return (
    <TestFrame
      key={def.id} // each test runs at most once per run
      definition={def}
      variant={variant}
      role={role}
      layout={layout}
      disableLandscapeCheck={disableLandscapeCheck}
      onFinish={onFinish}
      progress={{ kind: "rounds", round: rounds.round, task }}
      onDevTick={onDevTick}
    />
  );
}
