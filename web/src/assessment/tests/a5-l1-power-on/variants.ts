import type { VariantData } from "./score";

// One cause per variant, the same for every role. Places are invented.
export const VARIANTS: VariantData[] = [
  { cause: "monitorOff", place: "PC-INTA-07 · Sesterna" },
  { cause: "pcOff", place: "PC-ADM-03 · Kancelář 2" },
  { cause: "bothOff", place: "PC-CHIR-12 · Pracovna lékařů" },
];
