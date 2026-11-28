// "Na co se zaměřit": prioritised, DigComp-grounded recommendations for an ended round.
// Content and rule: src/lib/focus.ts. Groups only, never a person; nothing is assigned automatically.
import Link from "next/link";
import { TASK_INFO, TASK_LEVEL_CS } from "@/assessment/result-feedback";
import { FOCUS_HIGH_PCT, FOCUS_MEDIUM_PCT, MIN_GROUP_SIZE } from "@/lib/config";
import {
  PREREQUISITES,
  PRIORITY_LABEL_CS,
  STRENGTH_NOTE_CS,
  TARGET_LEVEL_CS,
  type Focus,
  type FocusPoint,
} from "@/lib/focus";
import { Section } from "./parts";

/** Management sees all position groups at once, so the one role-worded task gets a neutral label. */
function taskLabel(taskId: string): string {
  if (taskId === "A3-L2-structured-handover")
    return "Vyplnit strukturovaný formulář (předávka SBAR nebo zápis z porady)";
  return TASK_INFO[taskId]?.situationCs("nonmedical") ?? taskId;
}

/** Detailed cards shown open; the rest are one click away, so the order stays the message. */
const EXPANDED = 3;

export function FocusSection({ focus }: { focus: Focus }) {
  const high = focus.points.filter((p) => p.priority === "high").map((p) => p.nameCs);
  return (
    <Section title="Na co se zaměřit" intro={TARGET_LEVEL_CS}>
      <p className="mt-4 rounded-2xl bg-accent-soft px-5 py-4 text-lg">
        {high.length > 0 ? (
          <>
            <span className="font-semibold">Začněte oblastí {focus.points[0].nameCs}.</span>
            {high.length > 1 && <> Hlavní priority celkem: {high.join(", ")}.</>}
          </>
        ) : focus.points.length > 0 ? (
          <>
            <span className="font-semibold">Žádná oblast není kritická.</span> Níže jsou oblasti, kde podpora pomůže.
          </>
        ) : (
          <span className="font-semibold">Ve všech měřených oblastech je nemocnice na dobré úrovni.</span>
        )}
      </p>

      {focus.prerequisites > 0 && <PrerequisitesCard count={focus.prerequisites} />}

      <ol className="mt-6 space-y-6">
        {focus.points.slice(0, EXPANDED).map((p, i) => (
          <FocusCard key={p.area} point={p} order={i + 1} />
        ))}
      </ol>
      {focus.points.length > EXPANDED && (
        <>
          <details className="mt-6 print:hidden">
            <summary className="inline-flex min-h-11 cursor-pointer items-center text-base font-medium text-accent">
              Další oblasti ({focus.points.length - EXPANDED}):{" "}
              {focus.points
                .slice(EXPANDED)
                .map((p) => p.nameCs)
                .join(", ")}
            </summary>
            <ol start={EXPANDED + 1} className="mt-4 space-y-6">
              {focus.points.slice(EXPANDED).map((p, i) => (
                <FocusCard key={p.area} point={p} order={EXPANDED + i + 1} />
              ))}
            </ol>
          </details>
          <ol start={EXPANDED + 1} className="mt-6 hidden space-y-6 print:block">
            {focus.points.slice(EXPANDED).map((p, i) => (
              <FocusCard key={p.area} point={p} order={EXPANDED + i + 1} />
            ))}
          </ol>
        </>
      )}

      {focus.strengths.length > 0 && (
        <div className="mt-6 rounded-3xl border border-line bg-surface px-6 py-5">
          <h3 className="text-lg font-semibold">Na čem stavět</h3>
          <p className="mt-1 text-base">
            {focus.strengths.map((s) => `${s.nameCs} (${s.pct} % potřebuje podporu)`).join(", ")}.
          </p>
          <p className="mt-2 text-base text-ink-muted">{STRENGTH_NOTE_CS}</p>
        </div>
      )}

      <p className="mt-6 text-sm text-ink-muted">
        Jak vznikají: oblast je hlavní prioritou, když podporu potřebuje aspoň {FOCUS_HIGH_PCT} % lidí, doporučená od{" "}
        {FOCUS_MEDIUM_PCT} %. Pracoviště a úkoly se jmenují jen ze skupin od {MIN_GROUP_SIZE} lidí. Doporučení se týkají
        skupin, ne jednotlivců, a nic nepřidělují automaticky. Cíle citují rámec DigComp 3.0 (Evropská komise, JRC
        2025), který je nepovinný a má se přizpůsobit místním potřebám (kap. 1.6).
      </p>
    </Section>
  );
}

function PriorityChip({ priority }: { priority: FocusPoint["priority"] }) {
  const style =
    priority === "high"
      ? "border-attention bg-attention-soft text-attention"
      : "border-accent bg-accent-soft text-accent";
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-0.5 text-sm font-semibold ${style}`}>
      {PRIORITY_LABEL_CS[priority]}
    </span>
  );
}

function FocusCard({ point: p, order }: { point: FocusPoint; order: number }) {
  return (
    <li className="rounded-3xl border border-line bg-surface px-5 py-5 break-inside-avoid sm:px-6 sm:py-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="text-xl font-semibold">
          <span className="text-ink-muted">{order}. </span>
          {p.nameCs}
        </h3>
        <PriorityChip priority={p.priority} />
      </div>
      <p className="mt-2">
        <span className="text-3xl font-semibold tracking-tight tabular-nums">{p.pct} %</span>
        <span className="ml-2 text-base text-ink-muted">lidí potřebuje podporu</span>
      </p>
      <p className="mt-2 text-base text-ink-muted">{p.guide.whyCs}</p>

      <ul className="mt-4 space-y-1.5 text-base">
        {p.trend && (
          <li>
            <span className="font-medium">Vývoj: </span>
            {p.trend.delta > 0
              ? `o ${p.trend.delta} procentních bodů víc než v průzkumu „${p.trend.beforeName}“.`
              : `o ${-p.trend.delta} procentních bodů méně než v průzkumu „${p.trend.beforeName}“, zlepšení.`}
          </li>
        )}
        {p.workplaces.length > 0 && (
          <li>
            <span className="font-medium">Kde nejvíc: </span>
            {p.workplaces.map((w) => `${w.name} (${w.pct} %)`).join(", ")}.
          </li>
        )}
        {p.hardestTask && (
          <li>
            <span className="font-medium">Nejčastěji zatím nezvládnutá situace: </span>
            {taskLabel(p.hardestTask.taskId)} ({TASK_LEVEL_CS[p.hardestTask.level] ?? "úkol"}),{" "}
            {p.hardestTask.notYetPct} % z {p.hardestTask.met} lidí, kteří ji dostali.
          </li>
        )}
      </ul>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div>
          <h4 className="text-base font-semibold">Co má zvládat (DigComp 3.0)</h4>
          <ul className="mt-2 space-y-2 text-base">
            {p.guide.targets.map((t) => (
              <li key={t.ref}>
                <span className="mr-2 rounded-md bg-canvas px-1.5 py-0.5 font-mono text-sm text-ink-muted">
                  {t.ref}
                </span>
                {t.textCs}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-base font-semibold">Co udělat</h4>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-base">
            {p.guide.actionsCs.map((a) => (
              <li key={a}>{a}</li>
            ))}
            {p.course && (
              <li>
                Nabídnout kurz{" "}
                <Link
                  href={`/courses/${p.course.slug}`}
                  className="font-medium text-accent underline underline-offset-4"
                >
                  {p.course.titleCs}
                </Link>
                . V Myšce ho dostane doporučený každý, komu v této oblasti pomůže.
              </li>
            )}
          </ol>
        </div>
      </div>
    </li>
  );
}

function PrerequisitesCard({ count }: { count: number }) {
  return (
    <div className="mt-6 rounded-3xl border border-attention bg-attention-soft px-5 py-5 break-inside-avoid sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="text-lg font-semibold text-ink">Nejdřív základy: osobní úvod k počítači</h3>
        <span className="text-base font-semibold text-attention">
          {count === 1 ? "1 člověk" : count <= 4 ? `${count} lidé` : `${count} lidí`}
        </span>
      </div>
      <p className="mt-2 text-base text-ink">
        Neprošli úvodním vyzkoušením s myší, takže se k úlohám nedostali a podíly výše o nich nic neříkají.{" "}
        {PREREQUISITES.textCs} <span className="text-ink-muted">({PREREQUISITES.ref})</span>
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-base text-ink">
        {PREREQUISITES.actionsCs.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
    </div>
  );
}
