/** Safe ASCII slug for Content-Disposition fallback + UTF-8 filename*. Pure, client/server safe. */
export function roundPdfFilenames(roundName: string): { ascii: string; utf8: string } {
  const clean = roundName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const slug = clean || "pruzkum";
  return {
    ascii: `myska-${slug}.pdf`,
    utf8: `Myška – ${roundName.replace(/["\\/]/g, "-")}.pdf`,
  };
}
