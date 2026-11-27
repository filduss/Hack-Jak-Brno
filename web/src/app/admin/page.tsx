import { Suspense } from "react";
import type { Metadata } from "next";
import { AREAS } from "@/assessment/areas";
import { scoreAreas } from "@/assessment/scoring";
import { Heading, Lead, Screen } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { summarizeWorkplaces, type LatestResult, type WorkplaceSummary } from "@/lib/aggregate";
import { MIN_GROUP_SIZE } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { adminLogout } from "./actions";
import { CodesForm, LoginForm } from "./forms";

// Admin / manager view: access codes and aggregated results only. No per-person data (P9).

export const metadata: Metadata = { title: "Správa · Digital Ready" };

async function Admin() {
  if (!(await isAdmin())) {
    return (
      <Screen center>
        <Heading>Správa</Heading>
        <Lead>Přihlaste se heslem pro správce.</Lead>
        <LoginForm />
      </Screen>
    );
  }
  return <Dashboard />;
}

async function Dashboard() {
  const [workplaces, codesTotal, codesUsed, needOnboarding, finished] = await Promise.all([
    prisma.workplace.findMany({ select: { id: true, name: true } }),
    prisma.participant.count(),
    prisma.participant.count({ where: { firstUsedAt: { not: null } } }),
    prisma.participant.count({ where: { level0Status: "not_passed" } }),
    prisma.attempt.findMany({
      where: { finishedAt: { not: null } },
      orderBy: { finishedAt: "desc" },
      select: {
        participantId: true,
        workplaceId: true,
        answers: { select: { area: true, level: true, outcome: true } },
      },
    }),
  ]);

  // Each person counts once, with their latest finished attempt.
  const latest = new Map<string, LatestResult>();
  for (const a of finished) {
    if (!latest.has(a.participantId))
      latest.set(a.participantId, { workplaceId: a.workplaceId, scores: scoreAreas(a.answers) });
  }
  const summaries = summarizeWorkplaces(
    workplaces.sort((a, b) => a.name.localeCompare(b.name, "cs")),
    [...latest.values()],
  );

  return (
    <Screen wide>
      <div className="flex items-start justify-between gap-4 print:hidden">
        <div>
          <Heading>Přehled</Heading>
          <Lead>Kde poslat podporu. Jen souhrny, nikdy výsledky jednotlivců.</Lead>
        </div>
        <form action={adminLogout}>
          <button className="min-h-11 rounded-xl px-3 text-base text-ink-muted hover:bg-line/60 hover:text-ink">
            Odhlásit
          </button>
        </form>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 print:hidden">
        <Stat label="Vydané kódy" value={codesTotal} />
        <Stat label="Použité kódy" value={codesUsed} />
        <Stat label="Dokončená posouzení" value={latest.size} />
        <Stat label="Potřebují osobní úvod" value={needOnboarding} note="neprošli úvodním vyzkoušením" />
      </dl>

      <section className="mt-12 print:hidden">
        <h2 className="text-2xl font-semibold tracking-tight">Pracoviště</h2>
        <p className="mt-2 text-base text-ink-muted">
          Podíl lidí, kterým v dané oblasti pomůže kurz nebo podpora (úroveň Základní nebo Začínáte). Pracoviště s méně
          než {MIN_GROUP_SIZE} odpověďmi skrýváme kvůli ochraně soukromí.
        </p>
        <WorkplaceTable rows={summaries} />
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight print:hidden">Přístupové kódy</h2>
        <p className="mt-2 mb-5 text-base text-ink-muted print:hidden">
          Každý zaměstnanec dostane jeden kód. Kód je jediné, co o člověku víme.
        </p>
        <CodesForm />
      </section>
    </Screen>
  );
}

function Stat({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="rounded-3xl border border-line bg-surface px-5 py-4">
      <dt className="text-base text-ink-muted">{label}</dt>
      <dd className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">{value}</dd>
      {note && <dd className="mt-1 text-sm text-ink-muted">{note}</dd>}
    </div>
  );
}

// Sequential single-hue tint: the more people need support, the deeper the cell. Text stays ink.
function tint(pct: number) {
  if (pct >= 75) return "bg-need-3";
  if (pct >= 50) return "bg-need-2";
  if (pct >= 25) return "bg-need-1";
  return "";
}

function WorkplaceTable({ rows: all }: { rows: WorkplaceSummary[] }) {
  const rows = all.filter((r) => r.respondents !== 0);
  const empty = all.filter((r) => r.respondents === 0);
  return (
    <>
      <div className="mt-6 overflow-x-auto rounded-3xl border border-line bg-surface">
        <table className="w-full min-w-[46rem] text-left text-base">
          <thead>
            <tr className="border-b border-line text-sm text-ink-muted">
              <th scope="col" className="px-5 py-3 font-medium">
                Pracoviště
              </th>
              <th scope="col" className="px-3 py-3 text-right font-medium">
                Lidí
              </th>
              {AREAS.map((a) => (
                <th key={a.id} scope="col" className="px-3 py-3 text-right font-medium">
                  {a.nameCs}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}>
                <th scope="row" className="px-5 py-3 font-medium">
                  {r.name}
                </th>
                {r.suppressed ? (
                  <td colSpan={AREAS.length + 1} className="px-3 py-3 text-right text-ink-muted">
                    Méně než {MIN_GROUP_SIZE} odpovědí, skryto
                  </td>
                ) : (
                  <>
                    <td className="px-3 py-3 text-right tabular-nums">{r.respondents}</td>
                    {AREAS.map((a) => {
                      const pct = r.needSupportPct[a.id];
                      return (
                        <td
                          key={a.id}
                          className={`px-3 py-3 text-right tabular-nums ${pct !== undefined ? tint(pct) : ""}`}
                        >
                          {pct !== undefined ? `${pct} %` : "–"}
                        </td>
                      );
                    })}
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {empty.length > 0 && (
        <p className="mt-4 text-base text-ink-muted">Zatím bez odpovědí: {empty.map((r) => r.name).join(", ")}.</p>
      )}
    </>
  );
}

export default function AdminPage() {
  return (
    <Suspense>
      <Admin />
    </Suspense>
  );
}
