"use client";
// Registry: task mechanic -> React component. To add a real task type, write a component
// that takes TaskComponentProps, calls onComplete exactly once, and register it here.
import { useState, type ComponentType } from "react";
import { areaName } from "./areas";
import type { Mechanic, Outcome, TaskComponentProps } from "./types";
import { Button } from "@/components/ui";

const COMPONENTS: Partial<Record<Mechanic, ComponentType<TaskComponentProps>>> = {
  placeholder: PlaceholderTask,
};

/** Renders the component registered for the task's mechanic (placeholder if none yet). */
export function TaskView(props: TaskComponentProps) {
  const Component = COMPONENTS[props.spec.mechanic] ?? PlaceholderTask;
  return <Component {...props} />;
}

/** Stand-in until real tasks exist: shows where the task goes and lets a tester pick the outcome. */
function PlaceholderTask({ spec, onComplete }: TaskComponentProps) {
  const [shownAt] = useState(() => performance.now());

  const finish = (outcome: Outcome) => onComplete({ outcome, durationMs: Math.round(performance.now() - shownAt) });

  return (
    <div>
      <p className="text-base font-medium text-ink-muted">{areaName(spec.area)}</p>
      <h1 className="mt-2 text-[1.75rem] leading-tight font-semibold tracking-tight sm:text-[2rem]">{spec.promptCs}</h1>

      <div className="mt-8 flex h-64 flex-col items-center justify-center rounded-3xl border-2 border-dashed border-line-strong/50 bg-surface px-6 text-center">
        <p className="text-lg font-medium">Tady bude interaktivní úloha</p>
        <p className="mt-2 text-base text-ink-muted">Ukázka platformy: vyberte, jak úloha dopadla.</p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Button onClick={() => finish("correct")}>Zvládnuto</Button>
        <Button variant="secondary" onClick={() => finish("wrong")}>
          Nezvládnuto
        </Button>
      </div>
    </div>
  );
}
