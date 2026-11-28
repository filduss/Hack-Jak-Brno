// Admin navigation: one list, shown as the side panel on wide screens and inside the menu on phones.
// Grouped by what the manager wants to do: read results, preview what staff see, run surveys.
// The rounds come last because that list keeps growing; the fixed items stay in view above it.
import Link from "next/link";
import type { ReactNode } from "react";
import { formatDay, formatPeriod, type RoundStatus } from "@/lib/rounds";

const RECENT_ENDED = 3; // newer ended rounds stay in the list, older ones fold away

export type NavRound = { id: string; name: string; status: RoundStatus; startDate: string; endDate: string };

/** `active` is "overview", "stages", "questionnaire", "tests", "new" or a round id. */
export function AdminNav({ rounds, active }: { rounds: NavRound[]; active: string }) {
  // `rounds` is newest first: keep planned, running and the newest ended rounds; fold the rest.
  const ended = rounds.filter((r) => r.status === "ended");
  const olderIds = new Set(ended.slice(RECENT_ENDED).map((r) => r.id));
  const shown = rounds.filter((r) => !olderIds.has(r.id));
  const older = rounds.filter((r) => olderIds.has(r.id));
  const roundItem = (r: NavRound) => (
    <Item
      key={r.id}
      href={`/admin/rounds/${r.id}`}
      current={active === r.id}
      icon={<StatusDot status={r.status} />}
      meta={<RoundMeta round={r} />}
    >
      {r.name}
    </Item>
  );
  return (
    <div className="flex flex-col gap-6">
      <Group id="nav-results" label="Výsledky">
        <Item href="/admin" current={active === "overview"} icon={ICONS.overview}>
          Přehled
        </Item>
        <Item href="/admin/stages" current={active === "stages"} icon={ICONS.stages}>
          Stupně připravenosti
        </Item>
      </Group>

      <Group id="nav-preview" label="Náhledy">
        <Item href="/admin/questionnaire" current={active === "questionnaire"} icon={ICONS.questionnaire}>
          Dotazník po testu
        </Item>
        <Item href="/admin/tests" current={active === "tests"} icon={ICONS.tests}>
          Zkušební testy
        </Item>
      </Group>

      <Group id="nav-rounds" label="Průzkumy">
        <Item href="/admin/rounds/new" current={active === "new"} icon={ICONS.plus} accent>
          Nový průzkum
        </Item>
        {shown.map(roundItem)}
        {older.length > 0 && (
          <li>
            <details open={older.some((r) => r.id === active)} className="group/nav">
              <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-xl px-3 text-base text-ink-muted hover:bg-canvas [&::-webkit-details-marker]:hidden">
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5 shrink-0 transition-transform group-open/nav:rotate-180"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
                Starší průzkumy ({older.length})
              </summary>
              <ul className="flex flex-col gap-0.5">{older.map(roundItem)}</ul>
            </details>
          </li>
        )}
        {rounds.length === 0 && <li className="px-3 py-2 text-base text-ink-muted">Zatím žádný průzkum.</li>}
      </Group>
    </div>
  );
}

function Group({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div>
      <p id={id} className="px-3 pb-1 text-sm font-semibold text-ink-muted">
        {label}
      </p>
      <ul aria-labelledby={id} className="flex flex-col gap-0.5">
        {children}
      </ul>
    </div>
  );
}

function Item({
  href,
  current,
  icon,
  meta,
  accent = false,
  children,
}: {
  href: string;
  current: boolean;
  icon: ReactNode;
  meta?: ReactNode;
  accent?: boolean;
  children: ReactNode;
}) {
  // Current page: tinted row, bold text and an accent bar on the left (never colour alone).
  return (
    <li>
      <Link
        href={href}
        aria-current={current ? "page" : undefined}
        className={`relative flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 text-base transition-colors ${
          current
            ? "bg-accent-soft font-semibold text-ink before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-accent"
            : accent
              ? "font-medium text-accent hover:bg-accent-soft"
              : "text-ink hover:bg-canvas"
        }`}
      >
        <span aria-hidden className="flex size-5 shrink-0 items-center justify-center">
          {icon}
        </span>
        <span className="min-w-0">
          <span className="block truncate">{children}</span>
          {meta && <span className="block text-sm font-normal text-ink-muted">{meta}</span>}
        </span>
      </Link>
    </li>
  );
}

function RoundMeta({ round: r }: { round: NavRound }) {
  if (r.status === "running") return <span className="text-ok">Probíhá · do {formatDay(r.endDate)}</span>;
  if (r.status === "planned") return <>Připravený · od {formatDay(r.startDate)}</>;
  return <>{formatPeriod(r.startDate, r.endDate)}</>;
}

/** Status is always spelled out next to it; the dot only helps scanning. */
function StatusDot({ status }: { status: RoundStatus }) {
  if (status === "running") return <span className="size-2.5 rounded-full bg-ok ring-4 ring-ok-soft" />;
  if (status === "planned") return <span className="size-2.5 rounded-full border-2 border-line-strong" />;
  return <span className="size-2 rounded-full bg-line-strong" />;
}

function Icon({ paths }: { paths: string[] }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

const ICONS = {
  overview: <Icon paths={["M4 20h16", "M5 16l4.5-4.5 3 3L19 8"]} />,
  stages: <Icon paths={["M4 20h4v-4h4v-4h4V8h4"]} />,
  plus: <Icon paths={["M12 5v14", "M5 12h14"]} />,
  tests: <Icon paths={["M8 5.5v13l10.5-6.5z"]} />,
  questionnaire: (
    <Icon
      paths={[
        "M9 3h6v3H9z",
        "M9 4.5H6.5A1.5 1.5 0 0 0 5 6v13.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H15",
        "M9 12h6",
        "M9 16h4",
      ]}
    />
  ),
};
