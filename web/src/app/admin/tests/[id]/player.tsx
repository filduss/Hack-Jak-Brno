"use client";
// Admin test lab player: the real TestFrame with the hidden points shown above it. Only callbacks,
// no server calls: a try here is never stored and never counts in a round. Restart any time.
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { PASS_POINTS, TIME_LIMIT_MS } from "@/assessment/config";
import { passDeadlineMs } from "@/assessment/engine/points";
import { AREA_NAMES, LEVEL_NAMES, ROLE_NAMES } from "@/assessment/shell/areas";
import { useRunLayout } from "@/assessment/shell/layout-mode";
import { TestFrame } from "@/assessment/shell/TestFrame";
import { ALL_TESTS, findTest } from "@/assessment/tests/registry";
import type { Layout, Outcome, Role, TestResult } from "@/assessment/test-types";
import type { EndReason } from "@/assessment/engine/outcome";

type Tick = { activeMs: number; points: number; helpUsed: boolean; wrongAttempts: number };
const FRESH: Tick = { activeMs: 0, points: 100, helpUsed: false, wrongAttempts: 0 };

const ROLES = Object.keys(ROLE_NAMES) as Role[];
const OUTCOME: Record<Outcome, string> = { pass: "Splněno", ok: "Částečně", fail: "Nesplněno" };
const END_REASON: Record<EndReason, string> = {
  solved: "Vyřešeno",
  timeout: "Vypršel čas",
  skipped: "Přeskočeno",
  critical: "Nevratná chyba",
  wrong: "Jiná volba (jeden pokus)",
};

const isRole = (v: unknown): v is Role => ROLES.includes(v as Role);
const isLayout = (v: unknown): v is Layout => v === "desktop" || v === "mobile";
const seconds = (ms: number) => `${(ms / 1000).toFixed(1).replace(".", ",")} s`;

export function TestPlayer({
  testId,
  initialRole,
  initialLayout,
  logout,
}: {
  testId: string;
  initialRole?: string;
  initialLayout?: string;
  logout: ReactNode;
}) {
  const def = findTest(testId);
  const [variant, setVariant] = useState(0);
  const [role, setRole] = useState<Role>(isRole(initialRole) ? initialRole : "nonmedical");
  const [layoutChoice, setLayoutChoice] = useState<Layout | null>(isLayout(initialLayout) ? initialLayout : null);
  const [runKey, setRunKey] = useState(0);
  const [tick, setTick] = useState<Tick>(FRESH);
  const [result, setResult] = useState<TestResult | null>(null);

  const device = useRunLayout(); // null until mounted
  const layout = layoutChoice ?? device;
  // A real phone plays full screen; a computer previews the phone version in a phone-sized box.
  const phonePreview = layout === "mobile" && device === "desktop";

  const restart = (next: { variant?: number; role?: Role; layout?: Layout } = {}) => {
    if (next.variant !== undefined) setVariant(next.variant);
    if (next.role) setRole(next.role);
    if (next.layout) setLayoutChoice(next.layout);
    setResult(null);
    setTick(FRESH);
    setRunKey((k) => k + 1);
  };

  const index = ALL_TESTS.findIndex((t) => t.id === def.id);
  const nextTest = ALL_TESTS[(index + 1) % ALL_TESTS.length];
  const keep = new URLSearchParams({ role, ...(layout ? { layout } : {}) }).toString();

  const deadline = passDeadlineMs(tick.helpUsed);
  const leftToPass = Math.max(0, Math.ceil((deadline - tick.activeMs) / 1000));
  const wouldPass = tick.points >= PASS_POINTS;
  const sel = "min-h-11 rounded-xl border border-line-strong bg-surface px-3 text-base";
  const btn = "min-h-11 rounded-xl border border-line-strong bg-surface px-4 text-base font-medium hover:bg-canvas";

  return (
    <div className="flex h-dvh flex-col bg-canvas">
      <header className="shrink-0 border-b border-line bg-surface">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
          <Link href="/admin/tests" className="inline-flex min-h-11 items-center rounded-xl px-2 text-base font-medium text-accent hover:bg-accent-soft">
            ← Všechny testy
          </Link>
          <h1 className="min-w-0 flex-1 text-lg font-semibold">
            {def.id}
            <span className="block text-sm font-normal text-ink-muted">
              {def.area === 0 ? "Úvodní krok" : `${AREA_NAMES[def.area]} · ${LEVEL_NAMES[def.level as 1 | 2 | 3 | 4]}`} ·
              zkušební, nic se neukládá
            </span>
          </h1>
          {logout}
        </div>

        <div className="flex flex-wrap items-end gap-3 px-4 pb-3 sm:px-6">
          <label className="flex flex-col text-sm text-ink-muted">
            Varianta
            <select className={sel} value={variant} onChange={(e) => restart({ variant: Number(e.target.value) })}>
              {Array.from({ length: def.variantCount }, (_, i) => (
                <option key={i} value={i}>
                  {i + 1} z {def.variantCount}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col text-sm text-ink-muted">
            Pozice
            <select className={sel} value={role} onChange={(e) => restart({ role: e.target.value as Role })}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_NAMES[r]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col text-sm text-ink-muted">
            Zobrazení
            <select
              className={sel}
              value={layout ?? "desktop"}
              onChange={(e) => restart({ layout: e.target.value as Layout })}
            >
              <option value="desktop">Počítač</option>
              <option value="mobile">{device === "desktop" ? "Telefon (náhled 390 × 844)" : "Telefon"}</option>
            </select>
          </label>
          <button type="button" className={btn} onClick={() => restart()}>
            Znovu od začátku
          </button>
          <button type="button" className={btn} onClick={() => restart({ variant: (variant + 1) % def.variantCount })}>
            Další varianta
          </button>
          <Link href={`/admin/tests/${nextTest.id}?${keep}`} className={`${btn} inline-flex items-center`}>
            Další test →
          </Link>
        </div>

        <dl className="flex flex-wrap gap-x-6 gap-y-1 border-t border-line px-4 py-2 text-base tabular-nums sm:px-6">
          <Info label="Zbývá bodů" value={`${tick.points} ze 100`} strong />
          <Info label="Aktivní čas" value={`${seconds(tick.activeMs)} z ${TIME_LIMIT_MS / 1000} s`} />
          <Info
            label="Na splnění zbývá"
            value={wouldPass ? `${leftToPass} s` : "už nejde splnit"}
            note={`hranice ${PASS_POINTS} bodů`}
          />
          <Info label="Nápověda" value={tick.helpUsed ? "otevřená (−30)" : "neotevřená"} />
          <Info label="Další pokusy" value={String(tick.wrongAttempts)} />
        </dl>
      </header>

      {result && (
        <section aria-labelledby="lab-result" className="shrink-0 border-b border-line bg-surface px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <h2 id="lab-result" className="text-xl font-semibold">
              {result.outcome === "pass" ? "✓ " : "○ "}
              {OUTCOME[result.outcome]}
            </h2>
            <p className="text-base text-ink-muted tabular-nums">
              {END_REASON[result.endReason]} · {result.points} bodů · {seconds(result.durationMs)} · nápověda{" "}
              {result.helpUsed ? `v ${seconds(result.helpAtMs ?? 0)}` : "ne"} · další pokusy {result.wrongAttempts}
            </p>
            <button
              type="button"
              className="ml-auto min-h-11 rounded-xl bg-accent px-5 text-base font-semibold text-white hover:bg-accent-strong"
              onClick={() => restart()}
            >
              Zkusit znovu
            </button>
          </div>
          <details className="mt-2">
            <summary className="cursor-pointer text-sm text-ink-muted">Všechna data výsledku</summary>
            <pre className="mt-2 max-h-48 overflow-auto rounded-xl bg-canvas p-3 text-sm">{JSON.stringify(result, null, 2)}</pre>
          </details>
        </section>
      )}

      {layout === null ? (
        <div className="flex-1" />
      ) : phonePreview ? (
        <div className="flex min-h-0 flex-1 items-start justify-center overflow-auto p-4">
          <div
            style={{ width: 390, height: 844 }}
            className="flex max-w-full shrink-0 flex-col overflow-hidden rounded-[28px] border-8 border-ink bg-surface"
          >
            <TestFrame
              key={runKey}
              definition={def}
              variant={variant}
              role={role}
              layout="mobile"
              disableLandscapeCheck
              hideLeave
              onFinish={setResult}
              onDevTick={setTick}
            />
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          <TestFrame
            key={runKey}
            definition={def}
            variant={variant}
            role={role}
            layout={layout}
            hideLeave
            onFinish={setResult}
            onDevTick={setTick}
          />
        </div>
      )}
    </div>
  );
}

function Info({ label, value, note, strong = false }: { label: string; value: string; note?: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className={strong ? "font-semibold text-ink" : "text-ink"}>
        {value}
        {note && <span className="ml-1 text-sm text-ink-muted">({note})</span>}
      </dd>
    </div>
  );
}
