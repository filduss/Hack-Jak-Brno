"use client";
// Dev sandbox: run any test in any variant and role in a real TestFrame (plans/round-tests/02-shell.md).
// All tests; the real flow plays them in rounds (stages/rounds).
import Link from "next/link";
import { useState } from "react";
import { TIME_LIMIT_MS } from "../config";
import { passDeadlineMs } from "../engine/points";
import { ALL_TESTS } from "../tests/registry";
import type { Role, TestResult } from "../test-types";
import { ROLE_NAMES } from "./areas";
import { TestFrame } from "./TestFrame";

const BADGE = { pass: "bg-emerald-600", ok: "bg-amber-500", fail: "bg-red-600" } as const;

export function DevSandbox() {
  const [testId, setTestId] = useState(ALL_TESTS[0].id);
  const [variant, setVariant] = useState(0);
  const [role, setRole] = useState<Role>("nonmedical");
  const [runKey, setRunKey] = useState(0);
  const [result, setResult] = useState<TestResult | null>(null);
  const [tick, setTick] = useState({ activeMs: 0, points: 100, helpUsed: false, wrongAttempts: 0 });

  if (process.env.NODE_ENV === "production") return <p>Not available</p>;

  const def = ALL_TESTS.find((t) => t.id === testId)!;
  const restart = (v = variant) => {
    setVariant(v);
    setResult(null);
    setTick({ activeMs: 0, points: 100, helpUsed: false, wrongAttempts: 0 });
    setRunKey((k) => k + 1);
  };
  const sel = "min-h-11 rounded border border-line-strong bg-surface px-2";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-sm">
          Test
          <select
            className={sel}
            value={testId}
            onChange={(e) => {
              setTestId(e.target.value);
              setVariant(0);
              setResult(null);
              setTick({ activeMs: 0, points: 100, helpUsed: false, wrongAttempts: 0 });
              setRunKey((k) => k + 1);
            }}
          >
            {ALL_TESTS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id} — {t.title}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          Variant
          <select className={sel} value={variant} onChange={(e) => restart(Number(e.target.value))}>
            {Array.from({ length: def.variantCount }, (_, i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          Role
          <select
            className={sel}
            value={role}
            onChange={(e) => {
              setRole(e.target.value as Role);
              restart();
            }}
          >
            {(Object.keys(ROLE_NAMES) as Role[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_NAMES[r]}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className={sel} onClick={() => restart()}>
          Restart
        </button>
        <button type="button" className={sel} onClick={() => restart((variant + 1) % def.variantCount)}>
          Next variant
        </button>
        <Link className="ml-auto text-accent underline" href="/assessment/dev/run">
          Run full assessment →
        </Link>
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-surface px-4 py-3 text-sm">
        <p className="font-semibold text-ink">Jen pro vývoj – účastník body nevidí</p>
        <div className="mt-1 flex flex-wrap gap-x-6 gap-y-1 text-ink-muted tabular-nums">
          <span>Aktivní čas: {(tick.activeMs / 1000).toFixed(1)} s</span>
          <span>Body: <strong className="text-ink">{tick.points}</strong></span>
          <span>Nápověda: {tick.helpUsed ? "ano (−30)" : "ne"}</span>
          <span>Další pokusy: {tick.wrongAttempts}</span>
          <span>Limit pro splnění: {Math.floor((passDeadlineMs(false) - 1) / 1000)} s (s nápovědou {Math.floor((passDeadlineMs(true) - 1) / 1000)} s)</span>
          <span>Max čas: {TIME_LIMIT_MS / 1000} s</span>
        </div>
      </div>

      {/* The Stage layout fills its parent's height: give it one. */}
      <div className="mt-4 flex h-[80dvh] flex-col rounded-3xl border border-line">
        <TestFrame key={runKey} definition={def} variant={variant} role={role} onFinish={setResult} onDevTick={setTick} />
      </div>

      {result && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-4">
            <span className={`inline-block rounded-xl px-6 py-2 text-3xl font-bold text-white uppercase ${BADGE[result.outcome]}`}>
              {result.outcome}
            </span>
            <span className="text-lg text-ink">
              endReason: <strong>{result.endReason}</strong> · points: <strong>{result.points}</strong> · wrongAttempts:{" "}
              <strong>{result.wrongAttempts}</strong>
            </span>
          </div>
          <pre className="mt-3 overflow-auto rounded bg-surface p-3 text-sm">{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
