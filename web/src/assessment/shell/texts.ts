// The Czech texts of a test for one layout: mobile overrides fall back to the desktop texts.
import type { Layout, Role, TestDefinition } from "../test-types";

export function testTexts(def: TestDefinition, variant: number, role: Role, layout: Layout) {
  const m = layout === "mobile" ? def.mobile : undefined;
  return {
    instruction: (m?.instruction ?? def.instruction)(variant, role),
    hint: (m?.hint ?? def.hint)?.(variant, role),
    help: (m?.help ?? def.help)(variant, role),
    retryText: (m?.retryText ?? def.retryText)(variant, role),
  };
}
