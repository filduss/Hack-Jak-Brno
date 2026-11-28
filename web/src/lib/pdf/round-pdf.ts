// Server-only Typst PDF generator for admin survey rounds (/admin/rounds/[id]).
// Privacy guarantee: consumes ONLY the same aggregated, MIN_GROUP_SIZE-suppressed data as the admin round page.
import { readFileSync } from "node:fs";
import path from "node:path";
import { NodeCompiler } from "@myriaddreamin/typst-ts-node-compiler";
import { AREAS } from "@/assessment/areas";
import { TASK_INFO, TASK_LEVEL_CS } from "@/assessment/result-feedback";
import {
  FOCUS_HIGH_PCT,
  FOCUS_MEDIUM_PCT,
  MIN_GROUP_SIZE,
  TIME_ZONE,
} from "@/lib/config";
import { DEVICE_LABEL_CS, DEVICE_ON_CS, type Device } from "@/lib/devices";
import { STAGES } from "@/lib/emram/stages";
import type { HospitalReadiness, WorkplaceReadiness } from "@/lib/emram/evaluate";
import type { FeedbackSummary } from "@/lib/feedback-summary";
import type { ChangeFeeling } from "@/lib/followup-input";
import {
  buildFocus,
  PREREQUISITES,
  PRIORITY_LABEL_CS,
  STRENGTH_NOTE_CS,
  TARGET_LEVEL_CS,
  type Focus,
} from "@/lib/focus";
import type { NeedSupport, RoundSummary, WorkplaceSummary } from "@/lib/aggregate";
import {
  completedCount,
  listRounds,
  roundFeedback,
  roundMentors,
  roundReadiness,
  roundResults,
  roundSummary,
  type RoundRow,
} from "@/lib/round-results";
import { formatDay, formatPeriod, lastDay, STATUS_LABEL_CS, type RoundStatus } from "@/lib/rounds";
export { roundPdfFilenames } from "./filenames";

const FEELING_LABEL_CS: Record<ChangeFeeling, string> = {
  looking_forward: "Těší se",
  calm: "Jsou v klidu",
  some_worries: "Mají trochu obavy",
  big_worries: "Mají velké obavy",
  unsure: "Zatím nevědí",
};

const FONT_FILES = [
  "NotoSans-Regular.ttf",
  "NotoSans-Bold.ttf",
  "NotoSans-Italic.ttf",
  "DejaVuSansMono.ttf",
];

function taskLabelCs(taskId: string): string {
  return TASK_INFO[taskId]?.situationCs("nonmedical") ?? taskId;
}

function peopleCountCs(n: number): string {
  if (n === 1) return "1 člověk";
  if (n >= 2 && n <= 4) return `${n} lidé`;
  return `${n} lidí`;
}

export function formatGeneratedAt(now = new Date()): string {
  return new Intl.DateTimeFormat("cs-CZ", {
    timeZone: TIME_ZONE,
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);
}

export type RoundWithStatus = RoundRow & { status: RoundStatus };

export type EndedRoundPdfInput = {
  round: RoundWithStatus;
  device: Device;
  summary: RoundSummary;
  level0NotPassed: number;
  workplaces: WorkplaceSummary[];
  focus: Focus;
  before?: { name: string; needSupportPct: NeedSupport };
  readiness: { workplaces: WorkplaceReadiness[]; hospital: HospitalReadiness };
  feedback: FeedbackSummary;
  mentors: { id: string; name: string; contact: string | null; viaMicrosoft?: boolean; workplace: string }[];
  generatedAt?: string;
};

export type ActiveRoundPdfInput = {
  round: RoundWithStatus;
  completedCount: number;
  generatedAt?: string;
};

export function buildActiveRoundPayload(input: ActiveRoundPdfInput) {
  const { round } = input;
  const period = formatPeriod(round.startDate, round.endDate);
  return {
    docTitle: `${round.name} · Kód průzkumu · Myška`,
    mode: "active" as const,
    minGroupSize: MIN_GROUP_SIZE,
    generatedAt: input.generatedAt ?? formatGeneratedAt(),
    round: {
      name: round.name,
      code: round.code,
      status: round.status,
      statusLabel: STATUS_LABEL_CS[round.status],
      period,
      startDateFormatted: formatDay(round.startDate),
      endDateFormatted: formatDay(round.endDate),
      endedEarly: null,
    },
    activeNote:
      round.status === "planned"
        ? `Kód začne platit ${formatDay(round.startDate)} a bude fungovat do ${formatDay(round.endDate)} včetně. Je stejný pro všechny zaměstnance.`
        : `Kód platí do ${formatDay(round.endDate)} včetně. Je stejný pro všechny zaměstnance.`,
    completedCount: input.completedCount,
  };
}

export function buildEndedRoundPayload(input: EndedRoundPdfInput) {
  const { round, device, summary, focus, readiness, feedback, mentors } = input;
  const deviceLabel = DEVICE_LABEL_CS[device];
  const deviceOn = DEVICE_ON_CS[device];
  const period = formatPeriod(round.startDate, round.endDate);
  const endedEarly = round.endedAt ? formatDay(lastDay(round)) : null;
  const generatedAt = input.generatedAt ?? formatGeneratedAt();

  if (summary.suppressed) {
    return {
      docTitle: `${round.name} · ${deviceLabel} · Zpráva z průzkumu · Myška`,
      mode: "ended" as const,
      suppressed: true,
      device,
      deviceLabel,
      deviceOn,
      minGroupSize: MIN_GROUP_SIZE,
      generatedAt,
      round: {
        name: round.name,
        code: round.code,
        status: round.status,
        statusLabel: STATUS_LABEL_CS[round.status],
        period,
        startDateFormatted: formatDay(round.startDate),
        endDateFormatted: formatDay(round.endDate),
        endedEarly,
      },
    };
  }

  const highNames = focus.points.filter((p) => p.priority === "high").map((p) => p.nameCs);
  const focusBannerBold =
    highNames.length > 0
      ? `Začněte oblastí ${focus.points[0].nameCs}.`
      : focus.points.length > 0
        ? "Žádná oblast není kritická."
        : "Ve všech měřených oblastech je nemocnice na dobré úrovni.";
  const focusBannerRest =
    highNames.length > 1
      ? `Hlavní priority celkem: ${highNames.join(", ")}.`
      : highNames.length === 0 && focus.points.length > 0
        ? "Níže jsou oblasti, kde cílená podpora pomůže."
        : null;

  const evalHosp = readiness.hospital.evaluation;
  const kpis = [
    {
      label: "Dokončená posouzení",
      value: String(summary.respondents),
      note: deviceOn,
    },
    {
      label: "Osobní úvod 1:1",
      value: String(input.level0NotPassed),
      note: "za celý průzkum, neprošli úvodem s myší",
    },
    {
      label: "Stupeň připravenosti",
      value: evalHosp ? `Stupeň ${evalHosp.stage}` : "–",
      note: evalHosp ? STAGES[evalHosp.stage].nameCs : "málo dat pro odhad",
    },
    {
      label: "Hodnocení posouzení",
      value:
        !feedback.suppressed && feedback.ratings
          ? `${feedback.ratings.average.toLocaleString("cs-CZ")} z 5`
          : "–",
      note:
        !feedback.suppressed && feedback.ratings
          ? `${feedback.ratings.count} hodnocení hvězdičkami`
          : "nepovinný dotazník",
    },
  ];

  const focusPoints = focus.points.map((p, i) => {
    const signals: { label: string; value: string }[] = [];
    if (p.trend) {
      signals.push({
        label: "Vývoj",
        value:
          p.trend.delta > 0
            ? `o ${p.trend.delta} p. b. více než v průzkumu „${p.trend.beforeName}“`
            : `o ${-p.trend.delta} p. b. méně než v průzkumu „${p.trend.beforeName}“ (zlepšení)`,
      });
    }
    if (p.workplaces.length > 0) {
      signals.push({
        label: "Kde nejvíc",
        value: p.workplaces.map((w) => `${w.name} (${w.pct} %)`).join(", "),
      });
    }
    if (p.hardestTask) {
      signals.push({
        label: "Nejčastěji nezvládnutá situace",
        value: `${taskLabelCs(p.hardestTask.taskId)} (${TASK_LEVEL_CS[p.hardestTask.level] ?? "úkol"}) — ${p.hardestTask.notYetPct} % z ${p.hardestTask.met} lidí`,
      });
    }
    const actions = [...p.guide.actionsCs];
    if (p.course) {
      actions.push(`Nabídnout krátký kurz „${p.course.titleCs}“ (doporučen v Myšce každému, komu pomůže).`);
    }
    return {
      order: i + 1,
      nameCs: p.nameCs,
      priority: p.priority,
      priorityLabel: PRIORITY_LABEL_CS[p.priority],
      pct: p.pct,
      whyCs: p.guide.whyCs,
      signals,
      targets: p.guide.targets,
      actions,
    };
  });

  const stageByWorkplace = new Map<string, WorkplaceReadiness>(
    readiness.workplaces.map((w) => [w.id, w]),
  );

  const nonEmptyWorkplaces = input.workplaces.filter((w) => w.respondents !== 0);
  const emptyWorkplaces = input.workplaces.filter((w) => w.respondents === 0).map((w) => w.name);

  const workplaces = nonEmptyWorkplaces.map((w) => {
    const rw = stageByWorkplace.get(w.id);
    const stageLabel = rw && rw.status === "ok" ? `${rw.stage}` : "–";
    return {
      name: w.name,
      suppressed: w.suppressed,
      respondents: w.respondents,
      stageLabel,
      areas: AREAS.map((a) => {
        const pct = w.needSupportPct[a.id] ?? null;
        return {
          pct,
          label: pct === null ? "–" : `${pct} %`,
        };
      }),
    };
  });

  const pctShare = (n: number, total: number) => Math.round((n / total) * 100);

  return {
    docTitle: `${round.name} · ${deviceLabel} · Zpráva z průzkumu · Myška`,
    mode: "ended" as const,
    suppressed: false,
    device,
    deviceLabel,
    deviceOn,
    minGroupSize: MIN_GROUP_SIZE,
    focusHighPct: FOCUS_HIGH_PCT,
    focusMediumPct: FOCUS_MEDIUM_PCT,
    generatedAt,
    round: {
      name: round.name,
      code: round.code,
      status: round.status,
      statusLabel: STATUS_LABEL_CS[round.status],
      period,
      startDateFormatted: formatDay(round.startDate),
      endDateFormatted: formatDay(round.endDate),
      endedEarly,
    },
    kpis,
    targetLevelNote: TARGET_LEVEL_CS,
    focusBannerBold,
    focusBannerRest,
    prerequisites:
      focus.prerequisites > 0
        ? {
            countLabel: peopleCountCs(focus.prerequisites),
            ref: PREREQUISITES.ref,
            textCs: PREREQUISITES.textCs,
            actions: PREREQUISITES.actionsCs,
          }
        : null,
    focusPoints,
    strengths:
      focus.strengths.length > 0
        ? {
            summary: `${focus.strengths.map((s) => `${s.nameCs} (${s.pct} % potřebuje podporu)`).join(", ")}.`,
            note: STRENGTH_NOTE_CS,
          }
        : null,
    areasIntro: `Podíl lidí na úrovni Základní nebo Začínáte (čím méně, tím lépe).${
      input.before ? ` Srovnání „Minule“ je vůči průzkumu ${input.before.name}.` : ""
    }`,
    beforeName: input.before?.name ?? null,
    areas: AREAS.map((a) => {
      const pct = summary.needSupportPct[a.id] ?? null;
      const prev = input.before?.needSupportPct[a.id] ?? null;
      return {
        nameCs: a.nameCs,
        pct,
        pctLabel: pct === null ? "–" : `${pct} %`,
        prevLabel: prev === null ? "–" : `${prev} %`,
      };
    }),
    stageLadder: evalHosp
      ? {
          current: evalHosp.stage,
          currentName: STAGES[evalHosp.stage].nameCs,
          steps: STAGES.map((s) => ({
            id: s.id,
            nameCs: s.nameCs,
            reached: s.id <= evalHosp.stage,
            isCurrent: s.id === evalHosp.stage,
          })),
        }
      : null,
    workplaces,
    emptyWorkplaces: emptyWorkplaces.length > 0 ? emptyWorkplaces.join(", ") : null,
    feedback: feedback.suppressed
      ? { suppressed: true as const }
      : {
          suppressed: false as const,
          ratingSummary: feedback.ratings
            ? `Vyplněno ${feedback.responses} dotazníků · průměr ${feedback.ratings.average.toLocaleString("cs-CZ")} z 5 (${feedback.ratings.count} hodnocení)`
            : `Vyplněno ${feedback.responses} dotazníků`,
          stars: feedback.ratings
            ? ([5, 4, 3, 2, 1] as const).map((n) => ({
                label: `${n} z 5`,
                pct: pctShare(feedback.ratings!.perStar[n], feedback.ratings!.count),
              }))
            : null,
          feelings: feedback.feelings
            ? (Object.keys(FEELING_LABEL_CS) as ChangeFeeling[]).map((f) => ({
                label: FEELING_LABEL_CS[f],
                pct: pctShare(feedback.feelings!.per[f], feedback.feelings!.count),
              }))
            : null,
          comments: feedback.comments,
        },
    mentors: mentors.map((m) => ({
      name: m.name,
      workplace: m.workplace,
      contact: m.contact,
      verified: m.viaMicrosoft === true,
    })),
  };
}

export type RoundPdfPayload =
  | ReturnType<typeof buildActiveRoundPayload>
  | ReturnType<typeof buildEndedRoundPayload>;

let cachedCompiler: NodeCompiler | null = null;

function getCompiler(): NodeCompiler {
  if (cachedCompiler) return cachedCompiler;
  const fontsDir = path.join(process.cwd(), "src/lib/pdf/fonts");
  const fontBlobs = FONT_FILES.map((f) => readFileSync(path.join(fontsDir, f)));
  const template = readFileSync(path.join(process.cwd(), "src/lib/pdf/round-report.typ"), "utf-8");
  const logo = readFileSync(path.join(process.cwd(), "public/myska.svg"));

  const compiler = NodeCompiler.create({
    workspace: "/",
    fontArgs: [{ fontBlobs }],
  });
  compiler.addSource("/round-report.typ", template);
  compiler.mapShadow("/myska.svg", logo);
  cachedCompiler = compiler;
  return compiler;
}

/** Compiles a structured payload to PDF bytes via Typst. */
export function compileRoundPdf(payload: RoundPdfPayload): Buffer {
  const compiler = getCompiler();
  const compiled = compiler.compile({
    mainFilePath: "/round-report.typ",
    inputs: { data: JSON.stringify(payload) },
  });
  const err = compiled.takeError();
  if (err || !compiled.result) {
    const details = err ? JSON.stringify(err.shortDiagnostics) : "unknown Typst compile error";
    throw new Error(`Typst PDF compilation failed: ${details}`);
  }
  const pdf = compiler.pdf(compiled.result);
  compiler.evictCache(10);
  return pdf;
}

/** Loads a round's privacy-safe aggregates from DB and renders its PDF report. Returns null if round not found. */
export async function generateRoundPdfById(
  roundId: string,
  device: Device = "desktop",
): Promise<{ pdf: Buffer; round: RoundWithStatus } | null> {
  const rounds = await listRounds();
  const round = rounds.find((r) => r.id === roundId);
  if (!round) return null;

  if (round.status !== "ended") {
    const done = await completedCount(round.id);
    const payload = buildActiveRoundPayload({ round, completedCount: done });
    return { pdf: compileRoundPdf(payload), round };
  }

  const older = rounds.filter((r) => r.status === "ended" && r.startDate < round.startDate);
  const [results, readiness, feedback, mentors] = await Promise.all([
    roundResults(round.id, device),
    roundReadiness(round.id, device),
    roundFeedback(round.id),
    roundMentors(round.id),
  ]);

  let before: { name: string; needSupportPct: NeedSupport } | undefined;
  if (!results.summary.suppressed) {
    for (const r of older) {
      const s = await roundSummary(r.id, device);
      if (!s.suppressed) {
        before = { name: r.name, needSupportPct: s.needSupportPct };
        break;
      }
    }
  }

  const focus = buildFocus({
    needSupportPct: results.summary.needSupportPct,
    before,
    workplaces: results.workplaces,
    tasks: results.tasks,
    level0NotPassed: results.level0NotPassed,
  });

  const payload = buildEndedRoundPayload({
    round,
    device,
    summary: results.summary,
    level0NotPassed: results.level0NotPassed,
    workplaces: results.workplaces,
    focus,
    before,
    readiness,
    feedback,
    mentors,
  });

  return { pdf: compileRoundPdf(payload), round };
}
