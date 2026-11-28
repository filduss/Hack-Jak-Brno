// Admin building blocks shared by the overview and round tabs. Server components.
import Link from "next/link";
import type { ReactNode } from "react";
import { AREAS } from "@/assessment/areas";
import { LeaveButton } from "@/components/top-bar";
import { Heading, Lead, Screen } from "@/components/ui";
import type { NeedSupport, WorkplaceSummary } from "@/lib/aggregate";
import { MIN_GROUP_SIZE } from "@/lib/config";
import type { RoundStatus } from "@/lib/rounds";
import { adminLogout } from "./actions";
import { LoginForm } from "./forms";
import { TabStrip } from "./tab-strip";

export const NEED_SUPPORT_EXPLAINED =
  "Podíl lidí, kterým v oblasti pomůže kurz nebo podpora (úroveň Základní nebo Začínáte). Čím méně, tím lépe.";

export function AdminLogin() {
  return (
    <Screen center>
      <Heading>Správa</Heading>
      <Lead>Přihlaste se heslem pro správce.</Lead>
      <LoginForm />
    </Screen>
  );
}

type Tab = { id: string; name: string; status: RoundStatus };

/** Top bar and one tab per round. `active` is "overview", "stages", "questionnaire", "new" or a round id. */
export function AdminFrame({ rounds, active, children }: { rounds: Tab[]; active: string; children: ReactNode }) {
  return (
    <>
      <header className="no-print mx-auto flex w-full max-w-4xl flex-wrap items-center gap-3 px-5 pt-6 sm:px-8">
        <span className="mr-auto flex w-full items-center gap-3 text-2xl font-semibold whitespace-nowrap text-ink sm:w-auto">
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG, no optimisation needed */}
          <img src="/myska.svg" alt="" width={48} height={48} />
          <span>
            <span className="hidden sm:inline">Myška · </span>Správa
          </span>
        </span>
        <Link
          href="/admin/rounds/new"
          aria-current={active === "new" ? "page" : undefined}
          className="inline-flex min-h-14 items-center rounded-2xl px-3 text-lg font-semibold whitespace-nowrap text-accent sm:px-4 sm:text-xl hover:bg-accent-soft"
        >
          + Nový průzkum
        </Link>
        <form action={adminLogout}>
          <LeaveButton>Odhlásit</LeaveButton>
        </form>
      </header>
      {/* Too many rounds to fit: arrows page through the tabs (TabStrip); the page never scrolls sideways. */}
      <nav aria-label="Průzkumy" className="no-print mx-auto mt-3 w-full max-w-4xl px-5 sm:px-8">
        <TabStrip>
          <TabLink href="/admin" current={active === "overview"}>
            Přehled
          </TabLink>
          <TabLink href="/admin/stages" current={active === "stages"}>
            Stupně připravenosti
          </TabLink>
          <TabLink href="/admin/questionnaire" current={active === "questionnaire"}>
            Dotazník po testu
          </TabLink>
          {rounds.map((r) => (
            <TabLink key={r.id} href={`/admin/rounds/${r.id}`} current={active === r.id}>
              {r.name}
              {r.status === "running" && <span className="ml-1.5 font-normal text-ok">· probíhá</span>}
            </TabLink>
          ))}
        </TabStrip>
      </nav>
      <Screen wide>{children}</Screen>
    </>
  );
}

function TabLink({ href, current, children }: { href: string; current: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`inline-flex min-h-12 shrink-0 items-center border-b-2 px-4 text-base whitespace-nowrap ${
        current ? "border-accent font-semibold text-ink" : "border-transparent text-ink-muted hover:text-ink"
      }`}
    >
      {children}
    </Link>
  );
}

export function StatRow({ children }: { children: ReactNode }) {
  return <dl className="mt-8 grid gap-3 sm:grid-cols-2">{children}</dl>;
}

export function Stat({ label, value, note }: { label: string; value: number | string; note?: string }) {
  return (
    <div className="rounded-3xl border border-line bg-surface px-5 py-4">
      <dt className="text-base text-ink-muted">{label}</dt>
      <dd className="mt-1 text-4xl font-semibold tracking-tight">{value}</dd>
      {note && <dd className="mt-1 text-sm text-ink-muted">{note}</dd>}
    </div>
  );
}

export function Section({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      {intro && <p className="mt-2 text-base text-ink-muted">{intro}</p>}
      {children}
    </section>
  );
}

/** One row per area: name, a meter on the same-hue track, the share, and last round's share. */
export function AreaMeters({ now, before }: { now: NeedSupport; before?: NeedSupport }) {
  return (
    <ul className="mt-6 divide-y divide-line rounded-3xl border border-line bg-surface">
      {AREAS.map(({ id, nameCs }) => {
        const pct = now[id];
        const prev = before?.[id];
        return (
          <li key={id} className="grid gap-2 px-6 py-4 sm:grid-cols-[1fr_14rem_4.5rem] sm:items-center sm:gap-6">
            <div>
              <p className="text-lg font-semibold">{nameCs}</p>
              {prev !== undefined && <p className="text-sm text-ink-muted">minule {prev} %</p>}
            </div>
            <div
              role="img"
              aria-label={pct === undefined ? "neměřeno" : `${pct} % potřebuje podporu`}
              className="h-2 rounded-full bg-accent-soft"
            >
              {pct !== undefined && pct > 0 && (
                <div className="h-2 rounded-full bg-accent" style={{ width: `${pct}%` }} />
              )}
            </div>
            <p className="text-lg font-semibold tabular-nums sm:text-right">{pct === undefined ? "–" : `${pct} %`}</p>
          </li>
        );
      })}
    </ul>
  );
}

// Sequential single-hue tint: the more people need support, the deeper the cell. Text stays ink.
function tint(pct: number) {
  if (pct >= 75) return "bg-need-3";
  if (pct >= 50) return "bg-need-2";
  if (pct >= 25) return "bg-need-1";
  return "";
}

export function WorkplaceTable({ rows: all }: { rows: WorkplaceSummary[] }) {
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
            {rows.length === 0 && (
              <tr>
                <td colSpan={AREAS.length + 2} className="px-5 py-4 text-ink-muted">
                  Žádné odpovědi.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {empty.length > 0 && (
        <p className="mt-4 text-base text-ink-muted">Bez odpovědí: {empty.map((r) => r.name).join(", ")}.</p>
      )}
    </>
  );
}
