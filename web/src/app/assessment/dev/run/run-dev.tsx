"use client";
// Dev harness for running the full round-based assessment with live points and a result table.
import Link from "next/link";
import { useState } from "react";
import { TIME_LIMIT_MS } from "@/assessment/config";
import { estimateArea } from "@/assessment/engine/estimate";
import { passDeadlineMs } from "@/assessment/engine/points";
import { AREA_NAMES, LEVEL_NAMES, ROLE_NAMES } from "@/assessment/shell/areas";
import { RoundRunner } from "@/assessment/stages/rounds/RoundRunner";
import type { AreaId, Layout, Level, Role, TestResult } from "@/assessment/test-types";

export function RunDev() {
  const [role, setRole] = useState<Role>("nonmedical");
  const [layout, setLayout] = useState<Layout>("desktop");
  const [seed, setSeed] = useState<number | null>(null);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [tick, setTick] = useState({ activeMs: 0, points: 100, helpUsed: false, wrongAttempts: 0 });

  if (process.env.NODE_ENV === "production") return <p>Not available</p>;

  const start = () => {
    setResults(null);
    setTick({ activeMs: 0, points: 100, helpUsed: false, wrongAttempts: 0 });
    setSeed(Math.floor(Math.random() * 1_000_000_000));
  };

  if (seed !== null && results === null) {
    const runner = (
      <RoundRunner
        key={seed}
        role={role}
        seed={seed}
        layout={layout}
        disableLandscapeCheck={layout === "mobile"}
        onDone={setResults}
        onDevTick={setTick}
      />
    );
    return (
      <div className="flex min-h-dvh flex-col">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-line bg-surface px-4 py-2 text-sm text-ink-muted tabular-nums">
          <strong className="text-ink">Jen pro vývoj – účastník body nevidí</strong>
          <span>Aktivní čas: {(tick.activeMs / 1000).toFixed(1)} s / {TIME_LIMIT_MS / 1000} s</span>
          <span>Body: <strong className="text-ink">{tick.points}</strong> (limit {Math.floor((passDeadlineMs(tick.helpUsed) - 1) / 1000)} s)</span>
          <span>Nápověda: {tick.helpUsed ? "ano (−30)" : "ne"}</span>
          <span>Další pokusy: {tick.wrongAttempts}</span>
          <button type="button" className="ml-auto rounded border border-line-strong px-2 py-1 text-ink" onClick={() => setSeed(null)}>
            Ukončit
          </button>
        </div>
        {layout === "mobile" ? (
          <div className="flex flex-1 items-center justify-center bg-canvas p-4">
            <div style={{ width: 390, height: 844 }} className="flex flex-col overflow-hidden rounded-[28px] border-8 border-slate-800 bg-surface">
              {runner}
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">{runner}</div>
        )}
      </div>
    );
  }

  const sel = "min-h-11 rounded border border-line-strong bg-surface px-3";
  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-sm">
          Role
          <select className={sel} value={role} onChange={(e) => setRole(e.target.value as Role)}>
            {(Object.keys(ROLE_NAMES) as Role[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_NAMES[r]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          Rozložení
          <select className={sel} value={layout} onChange={(e) => setLayout(e.target.value as Layout)}>
            <option value="desktop">Počítač</option>
            <option value="mobile">Mobil 390×844</option>
          </select>
        </label>
        <button type="button" className="min-h-11 rounded-xl bg-accent px-6 font-semibold text-white hover:bg-accent-strong" onClick={start}>
          Spustit
        </button>
        <Link className="ml-auto text-accent underline" href="/assessment/dev">
          ← Sandbox jednotlivých testů
        </Link>
      </div>

      {results && (
        <div className="mt-8 space-y-6">
          <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas">
                <tr>
                  <th className="px-4 py-2">Test</th>
                  <th className="px-4 py-2">Ukončení</th>
                  <th className="px-4 py-2">Body</th>
                  <th className="px-4 py-2">Výsledek</th>
                  <th className="px-4 py-2">Aktivní čas</th>
                  <th className="px-4 py-2">Nápověda</th>
                  <th className="px-4 py-2">Další pokusy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {results.map((r) => (
                  <tr key={r.testId}>
                    <td className="px-4 py-2 font-medium">{r.testId}</td>
                    <td className="px-4 py-2">{r.endReason}</td>
                    <td className="px-4 py-2 tabular-nums">{r.points}</td>
                    <td className="px-4 py-2 font-semibold">{r.outcome}</td>
                    <td className="px-4 py-2 tabular-nums">{(r.durationMs / 1000).toFixed(1)} s</td>
                    <td className="px-4 py-2">{r.helpUsed ? "ano" : "ne"}</td>
                    <td className="px-4 py-2 tabular-nums">{r.wrongAttempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-4">
            <h2 className="text-lg font-semibold">Úrovně oblastí</h2>
            <ul className="mt-2 space-y-1 text-base">
              {([1, 2, 3, 4, 5] as AreaId[]).map((a) => {
                const steps = results
                  .filter((r) => r.area === a)
                  .map((r) => ({ level: r.level as Level, outcome: r.outcome }));
                const est = estimateArea(a, steps);
                return (
                  <li key={a}>
                    <strong>{AREA_NAMES[a]}:</strong> {est.level === 0 ? "Začínáte (0)" : `${LEVEL_NAMES[est.level]} (${est.level})`}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
