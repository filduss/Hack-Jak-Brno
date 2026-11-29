// Admin building blocks shared by the admin pages: frame with navigation, stats, tables. Server components.
import Link from "next/link";
import type { ReactNode } from "react";
import { AREAS } from "@/assessment/areas";
import { LeaveButton } from "@/components/top-bar";
import { Button, Heading, Lead, Screen } from "@/components/ui";
import type { NeedSupport, WorkplaceSummary } from "@/lib/aggregate";
import { DEVICE_LABEL_CS, DEVICES, type Device } from "@/lib/devices";
import { entraEnabled } from "@/lib/entra";
import { MIN_GROUP_SIZE } from "@/lib/config";
import { demoLoginEnabled } from "@/lib/admin";
import { adminDemoLogin, adminLogout } from "./actions";
import { AdminNav, type NavRound } from "./admin-nav";
import { More } from "./fold";
import { PrintUnfold } from "./fold-controls";
import { LoginForm } from "./forms";
import { MobileMenu } from "./mobile-menu";

// Must match the scoring rule (src/assessment/scoring.ts) and aggregate.ts `needSupport`.
export const NEED_SUPPORT_EXPLAINED =
  "V každé oblasti dostane člověk nejdřív základní úlohu, a když ji zvládne, středně těžkou. Podporu potřebuje ten, " +
  "kdo středně těžkou úlohu nezvládl: buď nezvládl ani základní (úroveň Začínáte), nebo zvládl jen ji (úroveň Základní). " +
  "Čím méně, tím lépe. " +
  "Oblasti a úrovně jsou podle evropského rámce digitálních dovedností DigComp 3.0.";

/** Czech plural for a count: countCs(3, ["člověk", "lidé", "lidí"]) is "3 lidé". */
export function countCs(n: number, [one, few, many]: [string, string, string]) {
  return `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;
}

/** Počítač | Telefon. Links keep the other search params. `sizes`: optional head counts (null = below MIN_GROUP_SIZE).
 *  `compact`: smaller pills, no top margin, for a row of pickers. */
export function DeviceSwitch({
  active,
  path,
  params = {},
  sizes,
  compact = false,
}: {
  active: Device;
  path: string;
  params?: Record<string, string>;
  sizes?: Record<Device, number | null>;
  compact?: boolean;
}) {
  return (
    <>
      <nav aria-label="Zařízení" className={`no-print flex flex-wrap ${compact ? "gap-1.5" : "mt-6 gap-2"}`}>
        {DEVICES.map((d) => {
          const sp = new URLSearchParams(params);
          if (d === "mobile") sp.set("device", "mobile");
          else sp.delete("device");
          const qs = sp.toString();
          const href = qs ? `${path}?${qs}` : path;
          const isCurrent = d === active;
          return (
            <Link
              key={d}
              href={href}
              aria-current={isCurrent ? "page" : undefined}
              className={`inline-flex min-h-11 items-center gap-1.5 border ${
                compact ? "rounded-lg px-3 text-sm" : "rounded-xl px-4 text-base"
              } ${
                isCurrent
                  ? "border-accent bg-accent-soft font-semibold text-ink"
                  : "border-line text-ink-muted hover:text-ink"
              }`}
            >
              <span>{DEVICE_LABEL_CS[d]}</span>
              {sizes && (
                <span className="font-normal text-ink-muted">
                  · {sizes[d] !== null ? countCs(sizes[d], ["člověk", "lidé", "lidí"]) : `méně než ${MIN_GROUP_SIZE}`}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

export function AdminLogin() {
  const entra = entraEnabled();
  return (
    <Screen center>
      <Heading>Admin</Heading>
      <Lead>{entra ? "Přihlaste se svým pracovním účtem Microsoft." : "Přihlaste se heslem do adminu."}</Lead>
      {entra ? <EntraLoginButton /> : <LoginForm />}
      {demoLoginEnabled() && (
        <form action={adminDemoLogin} className="mt-4">
          <Button type="submit" variant="secondary">
            Vstoupit bez přihlášení (ukázka)
          </Button>
        </form>
      )}
    </Screen>
  );
}

/** Starts Microsoft sign-in. A plain GET form, not a Link: a prefetch must never start a sign-in. */
export function EntraLoginButton() {
  return (
    <form method="get" action="/admin/login" className="mt-8">
      <Button type="submit">Přihlásit pracovním účtem</Button>
    </form>
  );
}

function Brand() {
  return (
    <Link
      href="/admin"
      className="flex items-center gap-3 rounded-2xl text-xl font-semibold whitespace-nowrap text-ink"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG, no optimisation needed */}
      <img src="/myska.svg" alt="" width={44} height={44} />
      {/* Phones show only the logo, so "Nabídka" and "Odhlásit" fit on the same line. */}
      <span className="sr-only sm:not-sr-only">Myška · Admin</span>
    </Link>
  );
}

export function Logout() {
  return (
    <form action={adminLogout}>
      <LeaveButton>Odhlásit</LeaveButton>
    </form>
  );
}

/** Side panel with the admin navigation (a top bar with a menu on narrower screens), then the page.
 *  `active` is "overview", "stages", "questionnaire", "tests", "new" or a round id. */
export function AdminFrame({ rounds, active, children }: { rounds: NavRound[]; active: string; children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col xl:flex-row">
      <aside className="no-print sticky top-0 hidden h-dvh w-72 shrink-0 flex-col border-r border-line bg-surface xl:flex">
        <div className="px-5 pt-6 pb-5">
          <Brand />
        </div>
        <nav aria-label="Admin" className="min-h-0 flex-1 overflow-y-auto px-3 pb-6">
          <AdminNav rounds={rounds} active={active} />
        </nav>
        <div className="border-t border-line p-4">
          <Logout />
        </div>
      </aside>
      <MobileMenu brand={<Brand />} logout={<Logout />}>
        <AdminNav rounds={rounds} active={active} />
      </MobileMenu>
      <div className="flex min-w-0 flex-1 flex-col">
        <PrintUnfold />
        <Screen wide>{children}</Screen>
      </div>
    </div>
  );
}

/** Key numbers without boxes: big and dark, so they are found again, each with a quiet label beside it. */
export function Figures({ children }: { children: ReactNode }) {
  return <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">{children}</dl>;
}

export function Figure({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex items-baseline gap-2">
      {/* dt before dd for valid HTML; `order` puts the number first on screen. */}
      <dt className="order-2 text-base text-ink-muted">{label}</dt>
      <dd className="order-1 text-3xl font-semibold tracking-tight tabular-nums">{value}</dd>
    </div>
  );
}

/** Czech plural form for a count when the number is shown separately: plural(3, ["člověk", "lidé", "lidí"]) is "lidé". */
export function plural(n: number, [one, few, many]: [string, string, string]) {
  return n === 1 ? one : n >= 2 && n <= 4 ? few : many;
}

export function StatRow({ children }: { children: ReactNode }) {
  return <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</dl>;
}

export function Stat({ label, value, note }: { label: string; value: number | string; note?: string }) {
  return (
    <div className="rounded-3xl border border-line bg-surface px-5 py-3">
      <dt className="text-base text-ink-muted">{label}</dt>
      <dd className="mt-1 text-3xl font-semibold tracking-tight">{value}</dd>
      {note && <dd className="mt-1 text-sm text-ink-muted">{note}</dd>}
    </div>
  );
}

/** An intro is one short sentence; anything longer goes into `help` ("Co to znamená?"). */
export function Section({
  title,
  intro,
  help,
  children,
}: {
  title: string;
  intro?: string;
  help?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      {intro && <p className="mt-2 text-base text-ink-muted">{intro}</p>}
      {help && <More>{help}</More>}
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
          <li key={id} className="grid gap-2 px-5 py-4 sm:grid-cols-[1fr_14rem_4.5rem] sm:items-center sm:gap-6">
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

type DataRow = { label: ReactNode; value: ReactNode; className?: string };

/** Card twin of a table row for phones and tablets (the tables need ~830 px, so they show from `lg` up). */
export function DataCard({
  title,
  subtitle,
  rows = [],
  children,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  rows?: DataRow[];
  children?: ReactNode;
}) {
  return (
    <li className="rounded-3xl border border-line bg-surface px-5 py-4">
      <p className="text-lg font-semibold">{title}</p>
      {subtitle && <p className="text-base text-ink-muted">{subtitle}</p>}
      {rows.length > 0 && (
        <dl className="mt-3 divide-y divide-line border-t border-line">
          {rows.map((r, i) => (
            <div key={i} className="flex items-center justify-between gap-4 py-2">
              <dt className="text-base">{r.label}</dt>
              <dd
                className={`rounded-lg px-2 text-base font-semibold whitespace-nowrap tabular-nums ${r.className ?? ""}`}
              >
                {r.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </li>
  );
}

/** The five areas as DataCard rows; `tinted` adds the same tint as the workplace table. */
export function areaRows(pct: NeedSupport, tinted = false): DataRow[] {
  return AREAS.map((a) => {
    const v = pct[a.id];
    return {
      label: a.nameCs,
      value: v === undefined ? "–" : `${v} %`,
      className: tinted && v !== undefined ? tint(v) : undefined,
    };
  });
}

/** List wrapper for DataCards: one column on phones, two on tablets, hidden from `lg` and in print (the table shows). */
export function DataCards({ children }: { children: ReactNode }) {
  return <ul className="mt-6 grid items-start gap-3 sm:grid-cols-2 lg:hidden print:hidden">{children}</ul>;
}

export function WorkplaceTable({ rows: all }: { rows: WorkplaceSummary[] }) {
  const rows = all.filter((r) => r.respondents !== 0);
  const empty = all.filter((r) => r.respondents === 0);
  return (
    <>
      <DataCards>
        {rows.map((r) =>
          r.suppressed ? (
            <DataCard key={r.id} title={r.name} subtitle={`Méně než ${MIN_GROUP_SIZE} odpovědí, skryto`} />
          ) : (
            <DataCard
              key={r.id}
              title={r.name}
              subtitle={`${r.respondents} lidí`}
              rows={areaRows(r.needSupportPct, true)}
            />
          ),
        )}
        {rows.length === 0 && <li className="text-base text-ink-muted">Žádné odpovědi.</li>}
      </DataCards>
      <div className="mt-6 hidden overflow-x-auto rounded-3xl border border-line bg-surface lg:block print:block">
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
