import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    instruction: "Přesuňte stažené výsledky pana Horáka do jeho složky.",
    file: { id: "f", name: "Vysledky_krev_Horak.pdf", kind: "pdf" },
    folders: [
      { id: "a", name: "Pacienti – Horák Jan", kind: "correct" },
      { id: "b", name: "Pacienti – Horáková Jana", kind: "lookalike" },
      { id: "c", name: "Rozpisy služeb", kind: "other" },
      { id: "d", name: "Školení", kind: "other" },
      { id: "e", name: "Osobní", kind: "other" },
    ],
  },
  {
    instruction: "Přesuňte prosincový rozpis služeb do složky s rozpisy.",
    file: { id: "f", name: "Rozpis_sluzeb_prosinec.xlsx", kind: "xlsx" },
    folders: [
      { id: "a", name: "Rozpisy služeb", kind: "correct" },
      { id: "b", name: "Rozpisy – archiv 2025", kind: "lookalike" },
      { id: "c", name: "Pacienti", kind: "other" },
      { id: "d", name: "Školení", kind: "other" },
      { id: "e", name: "Formuláře", kind: "other" },
    ],
  },
  {
    instruction: "Uložte prezentaci ze školení NIS do složky Školení.",
    file: { id: "f", name: "Skoleni_NIS_prezentace.pptx", kind: "pptx" },
    folders: [
      { id: "a", name: "Školení", kind: "correct" },
      { id: "b", name: "Školení – testy", kind: "lookalike" },
      { id: "c", name: "Rozpisy služeb", kind: "other" },
      { id: "d", name: "Pacienti", kind: "other" },
      { id: "e", name: "Osobní", kind: "other" },
    ],
  },
];
