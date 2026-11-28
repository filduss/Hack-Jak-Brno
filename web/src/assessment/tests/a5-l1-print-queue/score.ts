import type { TestReport } from "../../test-types";

// Print a document; the queue is blocked by someone else's stuck job. Fix: cancel that job.
// Pure state machine shared by the desktop and phone layouts.
export type JobStatus = "error" | "waiting" | "done" | "cancelled";
export interface Job {
  id: string;
  name: string;
  owner: string;
  pages: number;
  status: JobStatus;
  mine?: boolean;
}
export interface VariantData {
  skin: "clinical" | "admin";
  app: string; // window / app title
  docTitle: string;
  docLines: string[];
  docAccusative: string; // "propouštěcí zprávu" for the instruction
  docFile: string; // job name in the queue
  pages: number;
  printer: string;
  stuck: { name: string; owner: string; pages: number };
  done: { name: string; owner: string; pages: number };
}
export interface State {
  dialogOpen: boolean;
  queueOpen: boolean;
  jobs: Job[];
  selected: string | null;
  printed: boolean;
  prints: number; // times Tisknout was clicked
  restarts: number;
  pdfExports: number;
  cancelledMine: number;
  cancelledAll: number;
}
export type Action =
  | { type: "openPrint" }
  | { type: "closePrint" }
  | { type: "print" }
  | { type: "exportPdf" }
  | { type: "openQueue" }
  | { type: "closeQueue" }
  | { type: "select"; id: string }
  | { type: "cancel" }
  | { type: "restart" }
  | { type: "cancelAll" };

export const MY_JOB = "mine";

export const initialState = (v: VariantData): State => ({
  dialogOpen: false,
  queueOpen: false,
  jobs: [
    { id: "stuck", ...v.stuck, status: "error" },
    { id: "done", ...v.done, status: "done" },
  ],
  selected: null,
  printed: false,
  prints: 0,
  restarts: 0,
  pdfExports: 0,
  cancelledMine: 0,
  cancelledAll: 0,
});

const blocked = (jobs: Job[]) => jobs.some((j) => j.status === "error");

/** When nothing blocks the queue any more, a waiting job of mine prints. */
function settle(s: State): State {
  if (blocked(s.jobs)) return s;
  const mine = s.jobs.find((j) => j.mine && j.status === "waiting");
  if (!mine) return s;
  return { ...s, printed: true, jobs: s.jobs.map((j) => (j === mine ? { ...j, status: "done" } : j)) };
}

export function step(s: State, a: Action, v: VariantData): State {
  if (s.printed) return s;
  switch (a.type) {
    case "openPrint":
      return { ...s, dialogOpen: true };
    case "closePrint":
      return { ...s, dialogOpen: false };
    case "exportPdf":
      return { ...s, pdfExports: s.pdfExports + 1 };
    case "print": {
      const waiting = s.jobs.some((j) => j.mine && j.status === "waiting");
      const jobs = waiting
        ? s.jobs
        : [...s.jobs, { id: `${MY_JOB}${s.prints}`, name: v.docFile, owner: "vy", pages: v.pages, status: "waiting" as const, mine: true }];
      return settle({ ...s, dialogOpen: false, prints: s.prints + 1, jobs });
    }
    case "openQueue":
      return { ...s, queueOpen: true };
    case "closeQueue":
      return { ...s, queueOpen: false, selected: null };
    case "select":
      return { ...s, selected: a.id };
    case "cancel": {
      const job = s.jobs.find((j) => j.id === s.selected);
      if (!job || job.status === "done" || job.status === "cancelled") return s;
      const jobs = s.jobs.map((j) => (j === job ? { ...j, status: "cancelled" as const } : j));
      return settle({ ...s, jobs, selected: null, cancelledMine: s.cancelledMine + (job.mine ? 1 : 0) });
    }
    case "restart": // the stuck job fails again; anything else is unaffected
      return s.jobs.find((j) => j.id === s.selected)?.status === "error" ? { ...s, restarts: s.restarts + 1 } : s;
    case "cancelAll": {
      const jobs = s.jobs.map((j) => (j.status === "error" || j.status === "waiting" ? { ...j, status: "cancelled" as const } : j));
      return { ...s, jobs, selected: null, cancelledAll: s.cancelledAll + 1 };
    }
  }
}

export function score(s: State): TestReport {
  return {
    score: s.printed ? 1 : 0,
    details: {
      printed: s.printed,
      prints: s.prints,
      restarts: s.restarts,
      pdfExports: s.pdfExports,
      cancelledMine: s.cancelledMine,
      cancelledAll: s.cancelledAll,
    },
  };
}

export const STATUS_CS: Record<JobStatus, string> = {
  error: "Chyba – tisk zastaven",
  waiting: "Čeká",
  done: "Vytištěno",
  cancelled: "Zrušeno",
};

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {
  restartJob: "Zaseknutou úlohu jste zkusili restartovat. Pomůže ji zrušit.",
  cancelAll: "Zvolili jste Zrušit všechny dokumenty. Tím by se zrušily i tisky kolegů.",
  cancelOwn: "Zrušili jste vlastní tisk. Zrušit se měla zaseknutá úloha, která frontu blokuje.",
  exportPdf: "Místo tisku jste dokument uložili jako PDF.",
  save: "Místo tisku jste dokument uložili.",
  copy: "Místo tisku jste zvolili Kopírovat.",
  share: "Místo tisku jste zvolili Sdílet.",
} as const satisfies Record<string, string>;
export type WrongAction = keyof typeof WRONG_ACTIONS;

/** Which marked wrong button a queue/print action is in the current state; null = fine or just looking. */
export function wrongActionOf(s: State, a: Action): WrongAction | null {
  if (s.printed) return null;
  switch (a.type) {
    case "exportPdf":
      return "exportPdf";
    case "cancelAll":
      return "cancelAll";
    case "restart":
      return s.selected ? "restartJob" : null;
    case "cancel": {
      const job = s.jobs.find((j) => j.id === s.selected);
      return job?.mine && job.status === "waiting" ? "cancelOwn" : null;
    }
    default:
      return null;
  }
}
