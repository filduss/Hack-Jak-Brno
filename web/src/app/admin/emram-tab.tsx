// Readiness stages 0–7 (EMRAM-inspired). Server component, aggregates only: no head counts, no per-person data.
// Rule and reasons: plans/admin-emram.md. Colour never carries meaning alone: stage number and text do.
// The stage is an educated guess and the page says so first; the "how to go up" content cites DigComp 3.0.
import Link from "next/link";
import type { ReactNode } from "react";
import { areaName, AREA_LEVEL_LABEL_CS } from "@/assessment/areas";
import { COURSES } from "@/assessment/courses";
import { Card } from "@/components/ui";
import { MIN_GROUP_SIZE } from "@/lib/config";
import { gapCs, stageRuleCs } from "@/lib/emram/describe";
import type { StageGap, summarizeReadiness, WorkplaceReadiness } from "@/lib/emram/evaluate";
import { DIGCOMP_CITATION, DIGCOMP_URL, plansByArea, type PlanLevel, SKILLS, STEPS } from "@/lib/emram/improve";
import { STAGES, type StageId } from "@/lib/emram/stages";
import { DataCard, DataCards } from "./parts";

type Readiness = ReturnType<typeof summarizeReadiness>;

const PLAN_LEVELS: PlanLevel[] = ["basic", "intermediate", "advanced"];

const SECTIONS = [
  { id: "vysledek", label: "Výsledek" },
  { id: "jak-vys", label: "Jak postoupit výš" },
  { id: "pracoviste", label: "Pracoviště" },
  { id: "zpresnit", label: "Jak zpřesnit odhad" },
  { id: "vypocet", label: "Jak se počítá" },
  { id: "zdroje", label: "Zdroje" },
] as const;

export function EmramTab({ readiness }: { readiness: Readiness }) {
  const { workplaces, hospital } = readiness;
  const evaluation = hospital.evaluation;
  const visible = hospital.distribution.reduce((a, b) => a + b, 0);
  const noData = workplaces.filter((w) => w.status === "no_data");

  return (
    <>
      <GuessNotice />

      <nav aria-label="Obsah stránky" className="no-print mt-6">
        <ul className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {SECTIONS.map((s) => (
            <li key={s.id} className="flex">
              <a
                href={`#${s.id}`}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-line px-3 text-center text-base leading-tight text-ink-muted hover:border-accent hover:text-ink sm:w-auto sm:px-4"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Part id="vysledek" title="Výsledek">
        {evaluation === null ? (
          <Card className="mt-6">
            <p className="text-lg">
              Zatím žádné pracoviště nemá dost odpovědí (aspoň {MIN_GROUP_SIZE}
              ).
            </p>
            <p className="mt-1 text-base text-ink-muted">Kvůli ochraně soukromí menší skupiny neukazujeme.</p>
          </Card>
        ) : (
          <Card className="mt-6">
            <p className="text-base text-ink-muted">Odhad pro celou nemocnici</p>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-3 text-4xl font-semibold tracking-tight">
              Stupeň {evaluation.stage}
              <GuessBadge />
            </p>
            <p className="mt-1 text-xl">{STAGES[evaluation.stage].nameCs}</p>
            <p className="mt-1 text-sm text-ink-muted">Počítáno z pracovišť s dostatečným počtem odpovědí.</p>
            <StageLadder stage={evaluation.stage} />
          </Card>
        )}
      </Part>

      <Part
        id="jak-vys"
        title={evaluation?.nextStage != null ? `Jak se dostat na stupeň ${evaluation.nextStage}` : "Jak postoupit výš"}
        intro="Návrhy pro plánování podpory. Nic se nespouští automaticky a nikdo nedostane povinné školení."
      >
        {evaluation === null ? (
          <p className="mt-4 text-base">Návrhy se ukážou, až bude mít aspoň jedno pracoviště dost odpovědí.</p>
        ) : evaluation.nextStage === null ? (
          <p className="mt-4 text-base">
            Nejvyšší stupeň je splněn. Udržet ho pomůže pravidelné opakování průzkumu a podpora IT mentorů.
          </p>
        ) : (
          <ImprovePlan gaps={evaluation.gaps} />
        )}
      </Part>

      {evaluation !== null && (
        <Part id="pracoviste" title="Pracoviště" intro="Nejdřív ta, kde se podpora vyplatí nejvíc.">
          <WorkplaceStages rows={workplaces} />
          {noData.length > 0 && (
            <p className="mt-4 text-base text-ink-muted">Zatím bez odpovědí: {noData.map((w) => w.name).join(", ")}.</p>
          )}
          <h3 className="mt-10 text-lg font-semibold">Kolik pracovišť je na kterém stupni</h3>
          <ul className="mt-4 space-y-2">
            {hospital.distribution.map((n, stage) => (
              <li key={stage} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-3 text-base">
                <span>Stupeň {stage}</span>
                <span aria-hidden className="h-3 rounded-full bg-accent-soft">
                  {n > 0 && (
                    <span
                      className="block h-3 rounded-full bg-accent"
                      style={{ width: `${(n / Math.max(1, visible)) * 100}%` }}
                    />
                  )}
                </span>
                <span className="text-right font-semibold tabular-nums">{n}</span>
              </li>
            ))}
          </ul>
          {hospital.hiddenWorkplaces > 0 && (
            <p className="mt-4 text-base text-ink-muted">
              Skrytá pracoviště (méně než {MIN_GROUP_SIZE} odpovědí): {hospital.hiddenWorkplaces}.
            </p>
          )}
        </Part>
      )}

      <Part
        id="zpresnit"
        title="Jak zpřesnit odhad"
        intro="Čím víc a čím různorodějších odpovědí, tím blíž je odhad skutečnosti."
      >
        <ul className="mt-4 space-y-3 text-base">
          <Tip title="Pozvěte všechny, nejen ty, kdo si věří.">
            Když se zapojí hlavně zdatní, vyjde stupeň vyšší, než je skutečnost. Dejte na průzkum čas v pracovní době.
          </Tip>
          <Tip title="Ať z každého pracoviště odpoví aspoň 5 lidí, ideálně víc.">
            Pod {MIN_GROUP_SIZE} odpovědí pracoviště kvůli soukromí skrýváme; s 5 lidmi posune jeden člověk výsledek o
            20 procentních bodů.
          </Tip>
          <Tip title="Opakujte průzkum, třeba jednou za čtvrt roku.">
            Jedno měření je snímek. Teprve vývoj mezi průzkumy ukáže, jestli podpora funguje.
          </Tip>
          <Tip title="Ověřte odhad s lidmi z provozu.">
            Test měří jen to, co jde změřit krátkými úlohami. DigComp 3.0 upozorňuje, že hůře měřitelné dovednosti
            nejsou méně důležité (Příloha 2, A2.2, bod 6).
          </Tip>
        </ul>
      </Part>

      <Part id="vypocet" title="Jak se stupeň počítá">
        <p className="mt-4 text-base">
          Každý odpověděl na úlohy z pěti oblastí rámce DigComp 3.0. Pro každou oblast spočítáme podíl lidí na dané
          úrovni nebo výš. <strong>Platí vždy nejslabší oblast</strong> a stupeň se získá jen po splnění všech nižších,
          stejně jako v modelu EMRAM.
        </p>
        <ol className="mt-4 divide-y divide-line rounded-3xl border border-line bg-surface">
          {STAGES.map((s) => (
            <li key={s.id} className="grid gap-1 px-5 py-3 text-base sm:grid-cols-[13rem_1fr] sm:gap-4">
              <span className="font-semibold">
                {s.id} · {s.nameCs}
              </span>
              <span>{stageRuleCs(s)}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-ink-muted">
          Úroveň „{AREA_LEVEL_LABEL_CS.basic}“ odpovídá úrovni Basic v DigComp 3.0, „{AREA_LEVEL_LABEL_CS.intermediate}“
          úrovni Intermediate a „{AREA_LEVEL_LABEL_CS.advanced}“ úrovni Advanced.
        </p>
      </Part>

      <Part id="zdroje" title="Zdroje">
        <ul className="mt-4 space-y-3 text-base">
          <li>
            <p>{DIGCOMP_CITATION}</p>
            <p className="mt-1">
              <a href={DIGCOMP_URL} className="break-all text-accent underline underline-offset-4">
                {DIGCOMP_URL}
              </a>{" "}
              <span className="text-ink-muted">· licence CC BY 4.0</span>
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Úrovně (Tab. 3), předpoklady základní úrovně (kap. 2.4.2) a dovednosti v části „Jak postoupit výš“ (výroky
              o kompetencích, kap. 3; kód CS uvádí přesný výrok). Texty jsou naše zkrácené převyprávění v češtině.
            </p>
          </li>
          <li>
            <p>
              HIMSS EMRAM (Electronic Medical Record Adoption Model): stupně 0–7, každý vyšší vyžaduje všechny nižší.
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Použito jen jako inspirace pro tvar žebříčku. EMRAM je ochranná známka HIMSS; nejde o jeho hodnocení.
            </p>
          </li>
        </ul>
      </Part>
    </>
  );
}

/** The first thing on the page: one short line saying the stage is an educated guess. */
function GuessNotice() {
  return (
    <p className="mt-6 rounded-2xl bg-attention-soft px-4 py-3 text-base">
      <strong className="text-attention">Kvalifikovaný odhad, ne přesné měření.</strong> Vychází z krátkého testu a
      hranice stupňů jsou náš návrh podle modelu EMRAM, ne hodnocení HIMSS. Slouží jen k plánování podpory.
    </p>
  );
}

function GuessBadge() {
  return (
    <span className="rounded-full bg-attention-soft px-3 py-1 text-sm font-semibold tracking-normal text-attention">
      odhad
    </span>
  );
}

function Part({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mt-14 scroll-mt-24 xl:scroll-mt-6">
      <h2 id={`${id}-h`} className="text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      {intro && <p className="mt-2 text-base text-ink-muted">{intro}</p>}
      {children}
    </section>
  );
}

function Tip({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="rounded-2xl border border-line bg-surface px-5 py-4">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-ink-muted">{children}</p>
    </li>
  );
}

/** One card per area that holds the hospital back: where it is, what people need to manage, what to do. */
function ImprovePlan({ gaps }: { gaps: StageGap[] }) {
  const plans = plansByArea(gaps);
  const levels = PLAN_LEVELS.filter((l) => plans.some((p) => p.level === l));
  return (
    <>
      <Card className="mt-6">
        <h3 className="text-lg font-semibold">Co můžete udělat</h3>
        {levels.map((level) => (
          <div key={level} className="mt-3">
            {levels.length > 1 && <p className="text-base font-medium">Pro úroveň „{AREA_LEVEL_LABEL_CS[level]}“</p>}
            <ol className="mt-2 list-decimal space-y-2 pl-5 text-base">
              {STEPS[level].map((s) => (
                <li key={s.textCs}>
                  {s.textCs}
                  <span className="block text-sm text-ink-muted">{s.sourceCs}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
        <p className="mt-4 text-base">Kde začít a co přesně procvičit, ukazují oblasti níže, od největšího rozdílu.</p>
      </Card>
      <ol className="mt-4 space-y-4">
        {plans.map(({ area, gaps: areaGaps, level }, i) => {
          const course = COURSES.find((c) => c.area === area);
          return (
            <li key={area}>
              <Card>
                <p className="text-sm text-ink-muted">
                  {i === 0 && plans.length > 1 ? "Začněte tady · " : ""}Oblast {area} z 5
                </p>
                <h3 className="mt-1 text-xl font-semibold">{areaName(area)}</h3>
                <ul className="mt-2 space-y-1 text-base">
                  {areaGaps.map((g, j) => (
                    <li key={j}>
                      {g.currentPct === null ? (
                        "Zatím málo odpovědí k vyhodnocení."
                      ) : (
                        <>
                          Úroveň „{AREA_LEVEL_LABEL_CS[g.minLevel]}“ nebo vyšší: dnes{" "}
                          <strong className="tabular-nums">{g.currentPct} %</strong>, cíl{" "}
                          <strong className="tabular-nums">{g.targetPct} %</strong>
                        </>
                      )}
                    </li>
                  ))}
                </ul>

                <h4 className="mt-5 text-base font-semibold">
                  Co mají lidé zvládnout (DigComp 3.0, úroveň „{AREA_LEVEL_LABEL_CS[level]}“)
                </h4>
                <ul className="mt-2 space-y-1.5 text-base">
                  {SKILLS[area][level].map((s) => (
                    <li key={s.cs} className="flex gap-3">
                      <span className="mt-0.5 shrink-0 font-mono text-sm text-ink-muted">{s.cs}</span>
                      <span>{s.textCs}</span>
                    </li>
                  ))}
                </ul>

                {course && (
                  <p className="mt-5 text-base">
                    Kurz pro tuto oblast:{" "}
                    <Link href={`/courses/${course.slug}`} className="text-accent underline underline-offset-4">
                      {course.titleCs}
                    </Link>{" "}
                    <span className="text-ink-muted">({course.minutes} minut)</span>
                  </p>
                )}
              </Card>
            </li>
          );
        })}
      </ol>
    </>
  );
}

function GapList({ gaps, className = "" }: { gaps: StageGap[]; className?: string }) {
  return (
    <ul className={`list-disc space-y-1 pl-5 text-base ${className}`}>
      {gaps.map((g, i) => (
        <li key={i}>{gapCs(g)}</li>
      ))}
    </ul>
  );
}

/** Eight steps, 0 to 7. Reached steps are filled; the current one also says "Nyní" and has a ring. */
function StageLadder({ stage }: { stage: StageId }) {
  return (
    <ol aria-label="Stupně 0 až 7" className="mt-6 grid grid-cols-4 gap-2 lg:grid-cols-8">
      {STAGES.map((s) => {
        const reached = s.id <= stage;
        const current = s.id === stage;
        return (
          <li
            key={s.id}
            aria-current={current ? "step" : undefined}
            className={`flex min-h-20 flex-col justify-between rounded-2xl px-3 py-2 ${
              reached ? "bg-accent text-white" : "bg-line text-ink-muted"
            } ${current ? "ring-4 ring-ink ring-offset-2" : ""}`}
          >
            <span className="text-2xl font-semibold">{s.id}</span>
            <span className="hidden text-sm leading-tight sm:block">{s.nameCs}</span>
            <span className="text-sm font-semibold">
              {current ? "Nyní" : <span className="sr-only">{reached ? "dosaženo" : "zatím ne"}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function WorkplaceStages({ rows }: { rows: WorkplaceReadiness[] }) {
  const ok = rows
    .filter((r) => r.status === "ok")
    .sort((a, b) => a.stage - b.stage || a.name.localeCompare(b.name, "cs"));
  const hidden = rows.filter((r) => r.status === "suppressed");
  const pct = (n: number | null) => (n === null ? "–" : `${n} %`);
  return (
    <>
      <DataCards>
        {ok.map((r) => (
          <DataCard
            key={r.id}
            title={r.name}
            subtitle={`Stupeň ${r.stage} · ${STAGES[r.stage].nameCs} (odhad)`}
            rows={[
              { label: "Základní a výš*", value: pct(r.weakest.basic) },
              { label: "Středně pokročilá a výš*", value: pct(r.weakest.intermediate) },
            ]}
          >
            {r.nextStage === null ? (
              <p className="mt-3 text-base">Nejvyšší stupeň</p>
            ) : (
              <>
                <p className="mt-3 text-base font-medium">Co chybí k dalšímu stupni</p>
                <GapList gaps={r.gaps.slice(0, 2)} className="mt-1 text-sm" />
              </>
            )}
          </DataCard>
        ))}
        {hidden.map((r) => (
          <DataCard key={r.id} title={r.name} subtitle={`Méně než ${MIN_GROUP_SIZE} odpovědí, skryto`} />
        ))}
      </DataCards>
      <div className="mt-6 hidden overflow-x-auto rounded-3xl border border-line bg-surface lg:block">
        <table className="w-full min-w-[46rem] text-left text-base">
          <caption className="sr-only">Odhad stupně připravenosti po pracovištích, od nejnižšího</caption>
          <thead>
            <tr className="border-b border-line text-sm text-ink-muted">
              <th scope="col" className="px-5 py-3 font-medium">
                Pracoviště
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                Stupeň (odhad)
              </th>
              <th scope="col" className="px-3 py-3 text-right font-medium">
                Základní a výš*
              </th>
              <th scope="col" className="px-3 py-3 text-right font-medium">
                Středně pokročilá a výš*
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                Co chybí k dalšímu stupni
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {ok.map((r) => (
              <tr key={r.id} className="align-top">
                <th scope="row" className="px-5 py-3 font-medium">
                  {r.name}
                </th>
                <td className="px-3 py-3 whitespace-nowrap">
                  <span className="font-semibold">{r.stage}</span> · {STAGES[r.stage].nameCs}
                </td>
                <td className="px-3 py-3 text-right tabular-nums">{pct(r.weakest.basic)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{pct(r.weakest.intermediate)}</td>
                <td className="px-3 py-3">
                  {r.nextStage === null ? "Nejvyšší stupeň" : <GapList gaps={r.gaps.slice(0, 2)} className="text-sm" />}
                </td>
              </tr>
            ))}
            {hidden.map((r) => (
              <tr key={r.id}>
                <th scope="row" className="px-5 py-3 font-medium">
                  {r.name}
                </th>
                <td colSpan={4} className="px-3 py-3 text-ink-muted">
                  Méně než {MIN_GROUP_SIZE} odpovědí, skryto
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-ink-muted">
        * Podíl lidí v nejslabší oblasti. Co dělat na konkrétním pracovišti: stejné kroky jako výše, pro oblasti uvedené
        v části „Co chybí k dalšímu stupni“.
      </p>
    </>
  );
}
