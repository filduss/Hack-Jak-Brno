import type { TestReport } from "../../test-types";

// A document did not come out of the ward printer. Nothing on screen says why: the person opens the
// printers, reads their state and picks the fix that fits. One cause per variant:
// - stuck:        someone else's job is stuck with an error and blocks the queue → cancel that job
// - paused:       the ward printer was paused → resume it ("Pokračovat v tisku")
// - wrongPrinter: the job went to another ward's printer, which is offline → print again on the ward printer
// The other ward's printer is offline in every variant, so printing there never helps.
// Pure state machine shared by the desktop and phone layouts.
export type Cause = "stuck" | "paused" | "wrongPrinter";
export type PrinterId = "ward" | "other";
export type PrinterStatus = "ready" | "paused" | "offline";
export type JobStatus = "error" | "waiting" | "done" | "cancelled";
export interface Job {
  id: string;
  name: string;
  owner: string;
  pages: number;
  printer: PrinterId;
  status: JobStatus;
  mine?: boolean;
}
export interface DocData {
  skin: "clinical" | "admin";
  app: string; // window / app title
  docTitle: string;
  docLines: string[];
  docFile: string; // job name in the queue
  pages: number;
  printer: string; // the ward printer
  otherPrinter: string; // another ward's printer, offline
  stuck: { name: string; owner: string; pages: number };
  done: { name: string; owner: string; pages: number };
}
export type VariantData = DocData & { cause: Cause };

export interface State {
  printers: Record<PrinterId, PrinterStatus>;
  jobs: Job[];
  dialogOpen: boolean;
  dialogPrinter: PrinterId;
  panelOpen: boolean;
  panelPrinter: PrinterId;
  selected: string | null;
  printed: boolean;
  prints: number; // times Tisknout was clicked
  printsOther: number; // … with the other ward's printer chosen
  restarts: number;
  resumes: number;
  pauses: number;
  cancelledMine: number;
  cancelledAll: number;
}
export type Action =
  | { type: "openPrint" }
  | { type: "closePrint" }
  | { type: "choosePrinter"; printer: PrinterId }
  | { type: "print" }
  | { type: "openPanel" }
  | { type: "closePanel" }
  | { type: "showPrinter"; printer: PrinterId }
  | { type: "select"; id: string }
  | { type: "cancel" }
  | { type: "restart" }
  | { type: "cancelAll" }
  | { type: "togglePause" };

export function initialState(v: VariantData): State {
  const mine: Job = {
    id: "mine0",
    name: v.docFile,
    owner: "vy",
    pages: v.pages,
    printer: v.cause === "wrongPrinter" ? "other" : "ward",
    status: "waiting",
    mine: true,
  };
  const done: Job = { id: "done", ...v.done, printer: "ward", status: "done" };
  const stuck: Job = {
    id: "stuck",
    ...v.stuck,
    printer: "ward",
    status: "error",
  };
  return {
    printers: {
      ward: v.cause === "paused" ? "paused" : "ready",
      other: "offline",
    },
    jobs: v.cause === "stuck" ? [done, stuck, mine] : [done, mine],
    dialogOpen: false,
    dialogPrinter: v.cause === "wrongPrinter" ? "other" : "ward",
    panelOpen: false,
    panelPrinter: "ward",
    selected: null,
    printed: false,
    prints: 0,
    printsOther: 0,
    restarts: 0,
    resumes: 0,
    pauses: 0,
    cancelledMine: 0,
    cancelledAll: 0,
  };
}

const blocked = (s: State, p: PrinterId) => s.printers[p] !== "ready" || s.jobs.some((j) => j.printer === p && j.status === "error");

/** A ward printer that is ready and not blocked prints my waiting job. */
function settle(s: State): State {
  if (blocked(s, "ward")) return s;
  const mine = s.jobs.find((j) => j.mine && j.printer === "ward" && j.status === "waiting");
  if (!mine) return s;
  return {
    ...s,
    printed: true,
    jobs: s.jobs.map((j) => (j === mine ? { ...j, status: "done" } : j)),
  };
}

export function step(s: State, a: Action, v: VariantData): State {
  if (s.printed) return s;
  switch (a.type) {
    case "openPrint":
      return { ...s, dialogOpen: true };
    case "closePrint":
      return { ...s, dialogOpen: false };
    case "choosePrinter":
      return { ...s, dialogPrinter: a.printer };
    case "print": {
      const p = s.dialogPrinter;
      const waiting = s.jobs.some((j) => j.mine && j.printer === p && j.status === "waiting");
      const jobs = waiting
        ? s.jobs
        : [
            ...s.jobs,
            {
              id: `mine${s.prints + 1}`,
              name: v.docFile,
              owner: "vy",
              pages: v.pages,
              printer: p,
              status: "waiting" as const,
              mine: true,
            },
          ];
      return settle({
        ...s,
        dialogOpen: false,
        prints: s.prints + 1,
        printsOther: s.printsOther + (p === "other" ? 1 : 0),
        jobs,
      });
    }
    case "openPanel":
      return { ...s, panelOpen: true };
    case "closePanel":
      return { ...s, panelOpen: false, selected: null };
    case "showPrinter":
      return { ...s, panelPrinter: a.printer, selected: null };
    case "select":
      return { ...s, selected: a.id };
    case "cancel": {
      const job = s.jobs.find((j) => j.id === s.selected);
      if (!job || job.status === "done" || job.status === "cancelled") return s;
      const jobs = s.jobs.map((j) => (j === job ? { ...j, status: "cancelled" as const } : j));
      return settle({
        ...s,
        jobs,
        selected: null,
        cancelledMine: s.cancelledMine + (job.mine ? 1 : 0),
      });
    }
    case "restart": // a stuck job fails again; anything else is unaffected
      return s.jobs.find((j) => j.id === s.selected)?.status === "error" ? { ...s, restarts: s.restarts + 1 } : s;
    case "cancelAll": {
      const p = s.panelPrinter;
      const jobs = s.jobs.map((j) => (j.printer === p && (j.status === "error" || j.status === "waiting") ? { ...j, status: "cancelled" as const } : j));
      return { ...s, jobs, selected: null, cancelledAll: s.cancelledAll + 1 };
    }
    case "togglePause": {
      const p = s.panelPrinter;
      const st = s.printers[p];
      if (st === "offline") return s; // an offline printer does not react
      const resumed = st === "paused";
      return settle({
        ...s,
        printers: { ...s.printers, [p]: resumed ? "ready" : "paused" },
        resumes: s.resumes + (resumed ? 1 : 0),
        pauses: s.pauses + (resumed ? 0 : 1),
      });
    }
  }
}

/** My job still waiting on the offline printer of another ward (it would print there later). */
export const leftoverOther = (s: State) => s.jobs.some((j) => j.mine && j.printer === "other" && j.status === "waiting");

export function score(s: State, v: VariantData): TestReport {
  return {
    score: s.printed ? 1 : 0,
    details: {
      cause: v.cause,
      printed: s.printed,
      prints: s.prints,
      printsOther: s.printsOther,
      restarts: s.restarts,
      resumes: s.resumes,
      pauses: s.pauses,
      cancelledMine: s.cancelledMine,
      cancelledAll: s.cancelledAll,
      leftoverOther: leftoverOther(s),
    },
  };
}

export const STATUS_CS: Record<JobStatus, string> = {
  error: "Chyba – tisk zastaven",
  waiting: "Čeká",
  done: "Vytištěno",
  cancelled: "Zrušeno",
};

export const PRINTER_STATUS_CS: Record<PrinterStatus, string> = {
  ready: "Připravena",
  paused: "Pozastavena",
  offline: "Offline – nedostupná",
};

/** Printer state plus what blocks it, for the printer list. */
export function printerLine(s: State, p: PrinterId): string {
  if (s.printers[p] !== "ready") return PRINTER_STATUS_CS[s.printers[p]];
  return s.jobs.some((j) => j.printer === p && j.status === "error") ? "Chyba – úloha blokuje tisk" : PRINTER_STATUS_CS.ready;
}

export const waitingCount = (s: State, p: PrinterId) => s.jobs.filter((j) => j.printer === p && (j.status === "waiting" || j.status === "error")).length;

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. Opening panels, switching printers, selecting
 *  jobs and printing again on the ward printer are only looking around or harmless, so they stay neutral. */
export const WRONG_ACTIONS = {
  restartJob: "Úlohu jste zkusili restartovat. Zaseknutá úloha se tím znovu zasekne, pomůže ji zrušit.",
  cancelAll: "Zvolili jste Zrušit všechny. Tím by se zrušily i tisky kolegů.",
  cancelOwn: "Zrušili jste vlastní tisk na tiskárně, kde měl vyjet. Příčina tím nezmizí.",
  pausePrinter: "Pozastavili jste tiskárnu. Tím se tisk zastaví úplně.",
  printOther: "Dokument jste poslali na tiskárnu jiného oddělení, která je offline.",
  save: "Místo opravy tisku jste dokument uložili.",
  copy: "Místo opravy tisku jste zvolili Kopírovat.",
} as const satisfies Record<string, string>;
export type WrongAction = keyof typeof WRONG_ACTIONS;

/** Which marked wrong button an action is in the current state; null = a fix, harmless, or just looking. */
export function wrongActionOf(s: State, a: Action): WrongAction | null {
  if (s.printed) return null;
  const job = s.jobs.find((j) => j.id === s.selected);
  const live = !!job && (job.status === "error" || job.status === "waiting");
  switch (a.type) {
    case "restart":
      return live ? "restartJob" : null;
    case "cancelAll":
      return "cancelAll";
    case "cancel": // cancelling my job on the other ward's printer is good housekeeping, not wrong
      return job?.mine && job.printer === "ward" && job.status === "waiting" ? "cancelOwn" : null;
    case "togglePause":
      return s.printers[s.panelPrinter] === "ready" ? "pausePrinter" : null;
    case "print":
      return s.dialogPrinter === "other" ? "printOther" : null;
    default:
      return null;
  }
}
