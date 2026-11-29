// "Na co se zaměřit": prioritised, DigComp-grounded recommendations for an ended round.
// Content and rule: src/lib/focus.ts. Groups only, never a person; nothing is assigned automatically.
import Link from "next/link";
import type { ReactNode } from "react";
import { TASK_INFO, TASK_LEVEL_CS } from "@/assessment/result-feedback";
import {
  PREREQUISITES,
  PRIORITY_LABEL_CS,
  STRENGTH_NOTE_CS,
  type Focus,
  type FocusPoint,
} from "@/lib/focus";
import { FoldCard, More } from "./fold";
import { countCs, Section } from "./parts";

/** Management sees all position groups at once, so the one role-worded task gets a neutral label. */
function taskLabel(taskId: string): string {
  return TASK_INFO[taskId]?.situationCs("nonmedical") ?? taskId;
}

export function FocusSection({ focus }: { focus: Focus }) {
  return (
    <Section title="Na co se zaměřit">
      {focus.points.length === 0 && (
        <p className="mt-4 rounded-2xl bg-accent-soft px-5 py-4 text-lg font-semibold">
          Ve všech měřených oblastech je nemocnice na dobré úrovni.
        </p>
      )}

      {focus.prerequisites > 0 && <PrerequisitesCard count={focus.prerequisites} />}

      <ol className="mt-6 space-y-3">
        {focus.points.map((p, i) => (
          <li key={p.area}>
            <FocusCard point={p} order={i + 1} open={i === 0} />
          </li>
        ))}
      </ol>

      {focus.strengths.length > 0 && (
        <div className="mt-6 rounded-3xl border border-line bg-surface px-6 py-4">
          <p className="text-base">
            <span className="font-semibold">Na čem stavět: </span>
            {focus.strengths.map((s) => `${s.nameCs} (${s.pct} %)`).join(", ")}.
          </p>
          <More label="Co s tím" className="mt-1">
            <p>{STRENGTH_NOTE_CS}</p>
          </More>
        </div>
      )}
    </Section>
  );
}

/** One short fact of a focus card: label in the margin on wider screens, above the value on phones. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-ink-muted">{label}</dt>
      <dd className="mb-1.5 sm:mb-0">{children}</dd>
    </>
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

function FocusCard({ point: p, order, open }: { point: FocusPoint; order: number; open: boolean }) {
  return (
    <FoldCard
      open={open}
      title={
        <>
          <span className="text-ink-muted">{order}. </span>
          {p.nameCs}
        </>
      }
      teaser={
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {p.pct} % potřebuje podporu
          <PriorityChip priority={p.priority} />
        </span>
      }
    >
      <p className="text-base text-ink-muted">{p.guide.whyCs}</p>

      {(p.trend || p.workplaces.length > 0 || p.hardestTask) && (
        <dl className="mt-4 grid gap-x-4 gap-y-1.5 text-base sm:grid-cols-[8rem_1fr]">
          {p.trend && (
            <Fact label="Vývoj">
              {p.trend.delta > 0
                ? `+${p.trend.delta} p. b. od „${p.trend.beforeName}“, zhoršení`
                : `−${-p.trend.delta} p. b. od „${p.trend.beforeName}“, zlepšení`}
            </Fact>
          )}
          {p.workplaces.length > 0 && (
            <Fact label="Kde nejvíc">{p.workplaces.map((w) => `${w.name} ${w.pct} %`).join(", ")}</Fact>
          )}
          {p.hardestTask && (
            <Fact label="Nejtěžší úkol">
              {taskLabel(p.hardestTask.taskId)} ({TASK_LEVEL_CS[p.hardestTask.level] ?? "úkol"}). Zatím nezvládlo{" "}
              {p.hardestTask.notYetPct} % z těch, kdo ho dostali ({p.hardestTask.met}).
            </Fact>
          )}
        </dl>
      )}

      <p className="mt-5 text-base font-semibold">Co udělat</p>
      <ol className="mt-1.5 list-decimal space-y-1.5 pl-5 text-base">
        {p.guide.actionsCs.map((a) => (
          <li key={a}>{a}</li>
        ))}
        {p.course && (
          <li>
            Kurz{" "}
            <Link href={`/courses/${p.course.slug}`} className="font-medium text-accent underline underline-offset-4">
              {p.course.titleCs}
            </Link>
            , v Myšce doporučený každému, komu pomůže.
          </li>
        )}
      </ol>

      <More
        label={`Co má zvládat podle DigComp 3.0 (${p.guide.targets.length})`}
        className="mt-3"
        bodyClassName="text-ink"
      >
        <ul className="space-y-2">
          {p.guide.targets.map((t) => (
            <li key={t.ref}>
              <span className="mr-2 rounded-md bg-canvas px-1.5 py-0.5 font-mono text-sm text-ink-muted">{t.ref}</span>
              {t.textCs}
            </li>
          ))}
        </ul>
      </More>
    </FoldCard>
  );
}

function PrerequisitesCard({ count }: { count: number }) {
  return (
    <div className="mt-6 rounded-3xl border border-attention bg-attention-soft px-5 py-5 break-inside-avoid sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="text-lg font-semibold text-ink">Nejdřív základy: osobní úvod k počítači</h3>
        <span className="text-base font-semibold text-attention">{countCs(count, ["člověk", "lidé", "lidí"])}</span>
      </div>
      <p className="mt-2 text-base text-ink">
        Neprošli úvodním vyzkoušením s myší, takže se k úlohám nedostali a podíly výše o nich nic neříkají.
      </p>
      <More label="Co udělat" bodyClassName="text-ink">
        <p>
          {PREREQUISITES.textCs} <span className="text-ink-muted">({PREREQUISITES.ref})</span>
        </p>
        <ul className="list-disc space-y-1 pl-5">
          {PREREQUISITES.actionsCs.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </More>
    </div>
  );
}
