"use client";
// Runs one attempt: short intro, then one task per screen, saving each answer as it comes.
// Resumes after a reload (answered tasks are skipped). Finishes automatically when the time
// cap is reached; no countdown is shown (assessment-designer P12).
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { finishAttempt, recordAnswer } from "@/app/actions";
import { TaskView } from "@/assessment/task-components";
import type { TaskResult, TaskSpec } from "@/assessment/types";
import { Button, Heading } from "@/components/ui";

type Props = {
  plan: TaskSpec[];
  answeredIds: string[];
  startedAt: number; // epoch ms
  maxMinutes: number;
};

export function AssessmentRunner({ plan, answeredIds, startedAt, maxMinutes }: Props) {
  const firstOpen = plan.findIndex((t) => !answeredIds.includes(t.id));
  const [index, setIndex] = useState(firstOpen === -1 ? plan.length : firstOpen);
  const [started, setStarted] = useState(answeredIds.length > 0);
  const [saving, setSaving] = useState(false);
  const [finishing, startFinishing] = useTransition();
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    startFinishing(() => finishAttempt());
  }, []);

  // Time cap, measured from when the attempt was created on the server.
  useEffect(() => {
    const remaining = startedAt + maxMinutes * 60_000 - Date.now();
    const t = window.setTimeout(finish, Math.max(0, remaining));
    return () => window.clearTimeout(t);
  }, [startedAt, maxMinutes, finish]);

  // Everything answered (e.g. reload right before finishing): finish now.
  useEffect(() => {
    if (index >= plan.length) finish();
  }, [index, plan.length, finish]);

  async function onComplete(task: TaskSpec, result: TaskResult) {
    setSaving(true);
    await recordAnswer({ taskId: task.id, ...result });
    setSaving(false);
    setIndex((i) => i + 1);
  }

  if (!started) {
    return (
      <div>
        <Heading>Než začnete</Heading>
        <ul className="mt-8 space-y-5 text-lg">
          <Point>Čeká vás {tasksLabel(plan.length)} z běžné práce v nemocnici.</Point>
          <Point>Zabere to nejvýš {maxMinutes} minut.</Point>
          <Point>Nejde o zkoušku. Zjistíme jen, s čím vám můžeme pomoct.</Point>
        </ul>
        <Button className="mt-10" onClick={() => setStarted(true)}>
          Začít
        </Button>
      </div>
    );
  }

  const task = plan[index];
  if (!task || finishing) {
    return <p className="text-lg text-ink-muted">Ukládám vaše odpovědi…</p>;
  }

  return (
    <div>
      <Progress current={index + 1} total={plan.length} />
      <div className={`mt-10 ${saving ? "pointer-events-none opacity-60" : ""}`}>
        <TaskView key={task.id} spec={task} onComplete={(r) => onComplete(task, r)} />
      </div>
    </div>
  );
}

function Progress({ current, total }: { current: number; total: number }) {
  return (
    <div>
      <p className="text-base text-ink-muted">
        Úloha {current} z {total}
      </p>
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-label="Postup"
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
          style={{ width: `${((current - 1) / total) * 100}%` }}
        />
      </div>
    </div>
  );
}

function Point({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span aria-hidden className="mt-2.5 size-2 shrink-0 rounded-full bg-accent" />
      <span>{children}</span>
    </li>
  );
}

function tasksLabel(n: number) {
  if (n === 1) return "1 krátká úloha";
  if (n >= 2 && n <= 4) return `${n} krátké úlohy`;
  return `${n} krátkých úloh`;
}
