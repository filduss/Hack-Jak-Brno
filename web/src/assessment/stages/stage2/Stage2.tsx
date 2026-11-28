"use client";
// Stage 2: the mock-PC simulator tasks of STAGE2_TESTS, one after another, in the Stage UI
// (TestFrame renders StageLayout). Fixed order, no adaptivity. Help is offered after each test's
// helpAfterMs; nothing ends a task by itself.
import { useState } from "react";
import { pickVariant } from "../../engine/variants";
import { TestFrame } from "../../shell/TestFrame";
import { findTest } from "../../tests/registry";
import type { Role, TestResult } from "../../test-types";
import { STAGE2_TESTS } from "./list";

interface Stage2Props {
  role: Role;
  /** Random per attempt (set when the attempt starts): picks each test's variant. */
  seed: number;
  onDone: (results: TestResult[]) => void;
}

export function Stage2({ role, seed, onDone }: Stage2Props) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<TestResult[]>([]);
  const def = findTest(STAGE2_TESTS[index]);
  const variant = pickVariant(def.id, def.variantCount, new Set(), seed);

  const onFinish = (r: TestResult) => {
    const all = [...results, r];
    if (index + 1 >= STAGE2_TESTS.length) return onDone(all);
    setResults(all);
    setIndex(index + 1);
  };

  return (
    <TestFrame
      key={def.id}
      definition={def}
      variant={variant}
      role={role}
      onFinish={onFinish}
      progress={{ kind: "steps", step: index, total: STAGE2_TESTS.length }}
    />
  );
}
