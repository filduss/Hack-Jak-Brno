// The Czech texts of a test for one layout: mobile overrides fall back to the desktop texts.
import type { Layout, Role, TestDefinition } from "../test-types";

/** Bind single-letter Czech prepositions/conjunctions to the next word with a non-breaking space. */
export function czechNbsp(text: string): string {
  return text.replace(/(?<=^|[\s(„])([vskzouaiVSKZOUAI]) (?=\S)/g, "$1\u00a0");
}

export function testTexts(def: TestDefinition, variant: number, role: Role, layout: Layout) {
  const m = layout === "mobile" ? def.mobile : undefined;
  const rawHint = (m?.hint ?? def.hint)?.(variant, role);
  return {
    instruction: czechNbsp((m?.instruction ?? def.instruction)(variant, role)),
    hint: rawHint !== undefined ? czechNbsp(rawHint) : undefined,
    help: czechNbsp((m?.help ?? def.help)(variant, role)),
    retryText: czechNbsp((m?.retryText ?? def.retryText)?.(variant, role) ?? ""),
  };
}
