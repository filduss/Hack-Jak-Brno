// How each workplace finishes the sentence "Pracuji …" on the workplace screen.
// Keyed by Workplace.code (prisma/seed.ts); the stored name stays the official one for admin.
// Array order is display order: clinical places first, the general catch-all and offices last.
// Keep endings short (about 36 characters): the screen shows them in two columns without scrolling.

const PHRASES: [code: string, phrase: string][] = [
  ["LUZ", "na lůžkovém oddělení"],
  ["AMB", "v ambulanci"],
  ["URG", "na urgentním nebo centrálním příjmu"],
  ["SAL", "na operačních sálech"],
  ["RAD", "na radiologii"],
  ["LAB", "v laboratoři nebo na patologii"],
  ["TRF", "na transfuzním a tkáňovém oddělení"],
  ["KLIN", "na jiném klinickém pracovišti"],
  ["POJ", "v účtování pro zdravotní pojišťovny"],
  ["BO", "v ekonomice, personalistice nebo skladu"],
];

const BY_CODE = new Map(PHRASES);
const ORDER = new Map(PHRASES.map(([code], i) => [code, i]));

/** Whether the workplace code has a Czech "Pracuji …" sentence ending. */
export function hasPhrase(code: string): boolean {
  return BY_CODE.has(code);
}

/** Sentence ending for a workplace; an unknown code falls back to its plain name. */
export function phraseFor(w: { code: string; name: string }): string {
  return BY_CODE.get(w.code) ?? w.name;
}

/** Known workplaces in display order, any new ones after them alphabetically. */
export function sortWorkplaces<T extends { code: string; name: string }>(list: T[]): T[] {
  return [...list].sort(
    (a, b) =>
      (ORDER.get(a.code) ?? Infinity) - (ORDER.get(b.code) ?? Infinity) || a.name.localeCompare(b.name, "cs"),
  );
}
