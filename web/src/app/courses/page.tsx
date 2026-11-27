import type { Metadata } from "next";
import Link from "next/link";
import { COURSES } from "@/assessment/courses";
import { Heading, Lead, Screen } from "@/components/ui";
import { TopBar } from "@/components/top-bar";

export const metadata: Metadata = { title: "Kurzy · Digital Ready" };

export default function CoursesPage() {
  return (
    <>
      <TopBar />
      <Screen>
        <Heading>Kurzy</Heading>
        <Lead>Každý zabere jen pár minut. Vyberte si, kdy se vám to hodí.</Lead>
        <ul className="mt-8 space-y-3">
          {COURSES.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/courses/${c.slug}`}
                className="block rounded-3xl border border-line bg-surface px-6 py-5 transition-colors hover:border-accent"
              >
                <span className="block text-lg font-semibold">{c.titleCs}</span>
                <span className="block text-base text-ink-muted">
                  {c.summaryCs} · {c.minutes} minut
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/results"
          className="mt-8 inline-block text-base font-medium text-accent underline-offset-4 hover:underline"
        >
          Zpět na výsledek
        </Link>
      </Screen>
    </>
  );
}
