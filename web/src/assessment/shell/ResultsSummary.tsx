"use client";
import type { AssessmentSummary, Level, Role } from "../test-types";
import { findTest } from "../tests/registry";
import { AREA_NAMES, LEVEL_NAMES } from "./areas";

const MARK = { pass: "✔", ok: "≈", fail: "✘" } as const;

function LevelBar({ level, scale8 }: { level: number; scale8: number }) {
  return (
    <div className="flex gap-1" aria-hidden>
      {([1, 2, 3, 4] as Level[]).map((l) => {
        const filled = level >= l;
        const half = filled && l === level && scale8 % 2 === 1;
        return (
          <div key={l} className="h-3 flex-1 overflow-hidden rounded bg-line">
            {filled && <div className="h-full bg-accent" style={{ width: half ? "50%" : "100%" }} />}
          </div>
        );
      })}
    </div>
  );
}

export function ResultsSummary({ summary, role = "administrative" }: { summary: AssessmentSummary; role?: Role }) {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-[2rem] leading-tight font-semibold tracking-tight">Váš profil</h1>
      <ul className="mt-6 space-y-5">
        {summary.areas.map((a) => (
          <li key={a.area}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-lg font-semibold">{AREA_NAMES[a.area]}</span>
              <span className="text-base text-ink-muted">
                {a.level === 0 ? "Zatím pod základní úrovní" : LEVEL_NAMES[a.level]}
                {a.confidence === "low" && " · Orientační výsledek"}
              </span>
            </div>
            <div className="mt-2">
              <LevelBar level={a.level} scale8={a.scale8} />
            </div>
          </li>
        ))}
      </ul>
      {summary.basicDigitalSkills && <p className="mt-6 text-lg font-medium text-ok">Máte základní digitální dovednosti ve všech oblastech.</p>}
      <details className="mt-8 rounded-2xl border border-line bg-surface p-4">
        <summary className="cursor-pointer text-lg font-semibold">Jak se vám dařilo</summary>
        <ul className="mt-3 space-y-2">
          {summary.results.map((r, i) => {
            const def = findTest(r.testId);
            return (
              <li key={i} className="text-base">
                {def.instruction(r.variant, role)} <span aria-label={r.outcome}>{MARK[r.outcome]}</span>
                {r.helpUsed && <span className="text-ink-muted"> · s nápovědou</span>}
              </li>
            );
          })}
        </ul>
      </details>
    </div>
  );
}
