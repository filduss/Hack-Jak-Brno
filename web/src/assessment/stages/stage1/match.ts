/** Typed text equals the target, ignoring case, diacritics and extra spaces ("kalkulacka " = "Kalkulačka"). */
export function matchesQuery(text: string, target: string): boolean {
  const norm = (s: string) =>
    s
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ");
  return norm(text) === norm(target);
}
