"use client";
// List of every test for the admin test lab, grouped by area. A client component because the
// registry carries the test components and their text functions.
import Link from "next/link";
import { AREA_NAMES, LEVEL_NAMES } from "@/assessment/shell/areas";
import { ALL_TESTS } from "@/assessment/tests/registry";
import type { AreaId, TestDefinition } from "@/assessment/test-types";

const AREA_IDS: AreaId[] = [1, 2, 3, 4, 5];

export function TestList() {
  const gate = ALL_TESTS.filter((t) => t.area === 0);
  return (
    <div className="mt-8 flex flex-col gap-8">
      <Group title="Úvodní krok (Level 0)" tests={gate} />
      {AREA_IDS.map((a) => (
        <Group
          key={a}
          title={`${a}. ${AREA_NAMES[a]}`}
          tests={ALL_TESTS.filter((t) => t.area === a).sort((x, y) => x.level - y.level)}
        />
      ))}
    </div>
  );
}

function Group({ title, tests }: { title: string; tests: TestDefinition[] }) {
  return (
    <section>
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {tests.map((t) => (
          <li key={t.id}>
            <Link
              href={`/admin/tests/${t.id}`}
              className="flex h-full min-h-14 flex-col rounded-3xl border border-line bg-surface px-5 py-4 transition-colors hover:border-line-strong hover:bg-canvas"
            >
              <span className="text-sm font-semibold text-ink-muted">
                {t.level === 0 ? "Před testem" : `Úroveň ${t.level} · ${LEVEL_NAMES[t.level]}`}
              </span>
              <span className="mt-1 text-lg font-semibold text-ink">{t.instruction(0, "nonmedical")}</span>
              <span className="mt-1 text-sm text-ink-muted">
                {t.id} · {t.variantCount} {t.variantCount === 1 ? "varianta" : t.variantCount >= 5 ? "variant" : "varianty"}
                {t.mobile ? " · počítač i telefon" : " · jen počítač"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
