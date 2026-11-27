// The task plan for one attempt. Today: one placeholder per DigComp area, in a fixed order.
//
// To add real tasks: add their specs here (see the task spec format in
// .claude/agents/assessment-designer.md) and register their component in
// src/assessment/task-components.tsx. Adaptive selection (P6) and variants (P10)
// replace `buildPlan` later; the runner and the server only rely on its output.
import type { TaskSpec } from "./types";

const PLACEHOLDER_TASKS: TaskSpec[] = [
  {
    id: "placeholder-1",
    area: 1,
    competence: "1.1",
    level: "intermediate",
    mechanic: "placeholder",
    timeBudgetS: 60,
    promptCs: "Najděte v systému výsledek vyšetření.",
  },
  {
    id: "placeholder-2",
    area: 2,
    competence: "2.1",
    level: "intermediate",
    mechanic: "placeholder",
    timeBudgetS: 60,
    promptCs: "Pošlete kolegovi zprávu správným kanálem.",
  },
  {
    id: "placeholder-3",
    area: 3,
    competence: "3.1",
    level: "intermediate",
    mechanic: "placeholder",
    timeBudgetS: 60,
    promptCs: "Upravte text propouštěcí zprávy.",
  },
  {
    id: "placeholder-4",
    area: 4,
    competence: "4.2",
    level: "intermediate",
    mechanic: "placeholder",
    timeBudgetS: 60,
    promptCs: "Poznejte podvodný e-mail.",
  },
  {
    id: "placeholder-5",
    area: 5,
    competence: "5.1",
    level: "intermediate",
    mechanic: "placeholder",
    timeBudgetS: 60,
    promptCs: "Vyřešte, proč nejde vytisknout dokument.",
  },
];

export function buildPlan(): TaskSpec[] {
  return PLACEHOLDER_TASKS;
}

export function findTaskSpec(taskId: string): TaskSpec | undefined {
  return buildPlan().find((t) => t.id === taskId);
}
