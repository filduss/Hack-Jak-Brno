import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COURSES, findCourse } from "@/assessment/courses";
import { areaName } from "@/assessment/areas";
import { ButtonLink, Card, Heading, Lead, Screen } from "@/components/ui";
import { TopBar } from "@/components/top-bar";

// Course detail. Content is a placeholder until the team writes the micro-lessons.

export function generateStaticParams() {
  return COURSES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const course = findCourse((await params).slug);
  return { title: `${course?.titleCs ?? "Kurz"} · Digital Ready` };
}

export default function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  return (
    <>
      <TopBar />
      <Screen>
        <Suspense>
          <CourseContent params={params} />
        </Suspense>
        <ButtonLink href="/courses" variant="secondary" className="mt-8">
          Zpět na kurzy
        </ButtonLink>
      </Screen>
    </>
  );
}

async function CourseContent({ params }: { params: Promise<{ slug: string }> }) {
  const course = findCourse((await params).slug);
  if (!course) notFound();

  return (
    <>
      <p className="text-base font-medium text-ink-muted">
        {areaName(course.area)} · {course.minutes} minut
      </p>
      <div className="mt-2">
        <Heading>{course.titleCs}</Heading>
      </div>
      <Lead>{course.summaryCs}</Lead>
      <Card className="mt-8">
        <p className="text-lg">Kurz pro vás právě připravujeme.</p>
        <p className="mt-1 text-base text-ink-muted">Brzy tu najdete krátké lekce s ukázkami z nového systému.</p>
      </Card>
    </>
  );
}
