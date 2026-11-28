// Readiness stages 0–7 (EMRAM-inspired). Server component, aggregates only: no head counts, no per-person data.
// Rule and reasons: plans/admin-emram.md. Colour never carries meaning alone: stage number and text do.
import { Card } from "@/components/ui";
import { MIN_GROUP_SIZE } from "@/lib/config";
import { gapCs, stageRuleCs } from "@/lib/emram/describe";
import type { StageGap, summarizeReadiness, WorkplaceReadiness } from "@/lib/emram/evaluate";
import { STAGES, type StageId } from "@/lib/emram/stages";
import { Section } from "./parts";

type Readiness = ReturnType<typeof summarizeReadiness>;

export function EmramTab({ readiness }: { readiness: Readiness }) {
  const { workplaces, hospital } = readiness;
  const visible = hospital.distribution.reduce((a, b) => a + b, 0);
  const noData = workplaces.filter((w) => w.status === "no_data");

  return (
    <>
      <section className="mt-8">
        <p className="text-base text-ink-muted">
          Orientační stupeň 0 až 7 podle vzoru modelu EMRAM: pracoviště postoupí výš, až když dostatečný podíl lidí
          zvládá všech pět oblastí.
        </p>
        <p className="mt-2 text-base text-ink-muted">
          Nejde o oficiální hodnocení HIMSS ani o hodnocení lidí. Stupeň slouží jen k plánování podpory; nikdo kvůli
          němu nedostane povinné školení.
        </p>
        <details className="mt-4">
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-base font-medium text-accent">
            Jak se stupeň počítá
          </summary>
          <ol className="mt-3 space-y-2 text-base">
            {STAGES.map((s) => (
              <li key={s.id}>
                <span className="font-semibold">
                  Stupeň {s.id} – {s.nameCs}:
                </span>{" "}
                {stageRuleCs(s)}
              </li>
            ))}
          </ol>
          <p className="mt-3 text-base text-ink-muted">
            Platí vždy nejnižší oblast, a stupeň se získá jen po splnění všech nižších.
          </p>
        </details>
      </section>

      {hospital.evaluation === null ? (
        <Card className="mt-10">
          <p className="text-lg">Zatím žádné pracoviště nemá dost odpovědí (aspoň {MIN_GROUP_SIZE}).</p>
          <p className="mt-1 text-base text-ink-muted">Kvůli ochraně soukromí menší skupiny neukazujeme.</p>
        </Card>
      ) : (
        <>
          <Card className="mt-10">
            <p className="text-base text-ink-muted">Celá nemocnice</p>
            <p className="mt-1 text-4xl font-semibold tracking-tight">Stupeň {hospital.evaluation.stage}</p>
            <p className="mt-1 text-xl">{STAGES[hospital.evaluation.stage].nameCs}</p>
            <p className="mt-1 text-sm text-ink-muted">Počítáno z pracovišť s dostatečným počtem odpovědí.</p>
            <StageLadder stage={hospital.evaluation.stage} />
            <h2 className="mt-8 text-lg font-semibold">Co chybí k dalšímu stupni</h2>
            {hospital.evaluation.nextStage === null ? (
              <p className="mt-2 text-base">Nejvyšší stupeň je splněn.</p>
            ) : (
              <GapList gaps={hospital.evaluation.gaps.slice(0, 3)} className="mt-2" />
            )}
          </Card>

          <Section title="Kolik pracovišť je na kterém stupni">
            <ul className="mt-6 space-y-2">
              {hospital.distribution.map((n, stage) => (
                <li key={stage} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-3 text-base">
                  <span>Stupeň {stage}</span>
                  <span aria-hidden className="h-3 rounded-full bg-accent-soft">
                    {n > 0 && (
                      <span className="block h-3 rounded-full bg-accent" style={{ width: `${(n / Math.max(1, visible)) * 100}%` }} />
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
          </Section>

          <Section title="Pracoviště" intro="Nejdřív ta, kde se podpora vyplatí nejvíc.">
            <WorkplaceStages rows={workplaces} />
            {noData.length > 0 && (
              <p className="mt-4 text-base text-ink-muted">Zatím bez odpovědí: {noData.map((w) => w.name).join(", ")}.</p>
            )}
          </Section>
        </>
      )}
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
      <div className="mt-6 overflow-x-auto rounded-3xl border border-line bg-surface">
        <table className="w-full min-w-[46rem] text-left text-base">
          <caption className="sr-only">Stupeň připravenosti po pracovištích, od nejnižšího</caption>
          <thead>
            <tr className="border-b border-line text-sm text-ink-muted">
              <th scope="col" className="px-5 py-3 font-medium">Pracoviště</th>
              <th scope="col" className="px-3 py-3 font-medium">Stupeň</th>
              <th scope="col" className="px-3 py-3 text-right font-medium">Základní a výš*</th>
              <th scope="col" className="px-3 py-3 text-right font-medium">Středně pokročilá a výš*</th>
              <th scope="col" className="px-3 py-3 font-medium">Co chybí k dalšímu stupni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {ok.map((r) => (
              <tr key={r.id} className="align-top">
                <th scope="row" className="px-5 py-3 font-medium">{r.name}</th>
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
                <th scope="row" className="px-5 py-3 font-medium">{r.name}</th>
                <td colSpan={4} className="px-3 py-3 text-ink-muted">Méně než {MIN_GROUP_SIZE} odpovědí, skryto</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-ink-muted">* Podíl lidí v nejslabší oblasti.</p>
    </>
  );
}
