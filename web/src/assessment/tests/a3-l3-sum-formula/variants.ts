import type { VariantData } from "./score";

// One generic variant: a supplies order every department makes. The right formula is not listed first.
export const VARIANTS: VariantData[] = [
  {
    file: "Objednávka materiálu.xlsx",
    headers: { A: "Položka", B: "Počet kusů" },
    rows: [
      { item: "Rukavice (balení)", qty: 12 },
      { item: "Papír A4 (balení)", qty: 30 },
      { item: "Dezinfekce (litr)", qty: 8 },
      { item: "Roušky (balení)", qty: 25 },
      { item: "Toner do tiskárny", qty: 2 },
      { item: "Obálky", qty: 15 },
      { item: "Propisky", qty: 40 },
      { item: "Lepicí páska", qty: 6 },
    ],
    formulas: [
      { id: "sumTwo", code: "=SUMA(B2;B9)" },
      { id: "average", code: "=PRŮMĚR(B2:B9)" },
      { id: "sumRange", code: "=SUMA(B2:B9)" },
      { id: "count", code: "=POČET(B2:B9)" },
    ],
  },
];
