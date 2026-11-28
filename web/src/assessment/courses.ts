// Course catalogue and recommendations (assessment-designer P11).
// Titles and lengths are placeholders until the team writes the micro-lessons.
import { AREAS, levelRank } from "./areas";
import type { AreaId, AreaLevel } from "./types";
import type { AreaScores } from "./scoring";

export type Course = {
  slug: string;
  area: AreaId;
  titleCs: string;
  summaryCs: string;
  minutes: number;
};

export const COURSES: Course[] = [
  {
    slug: "prace-s-informacemi",
    area: 1,
    titleCs: "Jak rychle najít, co potřebujete",
    summaryCs: "Hledání v systému, třídění souborů a ověřování informací.",
    minutes: 10,
  },
  {
    slug: "komunikace",
    area: 2,
    titleCs: "Zprávy a sdílení v týmu",
    summaryCs: "Kdy napsat e-mail, kdy zprávu a jak bezpečně sdílet dokumenty.",
    minutes: 10,
  },
  {
    slug: "dokumenty",
    area: 3,
    titleCs: "Úprava dokumentů bez stresu",
    summaryCs: "Psaní, úprava a uložení dokumentu tak, aby ho ostatní našli.",
    minutes: 10,
  },
  {
    slug: "bezpecnost",
    area: 4,
    titleCs: "Bezpečně na počítači",
    summaryCs: "Hesla, podvodné e-maily a ochrana údajů pacientů.",
    minutes: 10,
  },
  {
    slug: "reseni-problemu",
    area: 5,
    titleCs: "Když něco nefunguje",
    summaryCs: "Co zkusit sami a kdy a jak požádat o pomoc.",
    minutes: 10,
  },
];

export function findCourse(slug: string): Course | undefined {
  return COURSES.find((c) => c.slug === slug);
}

// Safety and information handling matter most for the NIS rollout (P7), so they win ties.
const AREA_PRIORITY: AreaId[] = [4, 1, 2, 5, 3];
const MAX_RECOMMENDATIONS = 3;

/** Up to 3 courses, lowest area level first; areas at "advanced" or above get none. */
export function recommendCourses(scores: AreaScores): Course[] {
  return AREAS.map((a) => a.id)
    .filter((id): id is AreaId => scores[id] !== undefined && levelRank(scores[id]) < levelRank("advanced"))
    .sort(
      (a, b) =>
        levelRank(scores[a] as AreaLevel) - levelRank(scores[b] as AreaLevel) ||
        AREA_PRIORITY.indexOf(a) - AREA_PRIORITY.indexOf(b),
    )
    .slice(0, MAX_RECOMMENDATIONS)
    .map((area) => COURSES.find((c) => c.area === area))
    .filter((c): c is Course => c !== undefined);
}
