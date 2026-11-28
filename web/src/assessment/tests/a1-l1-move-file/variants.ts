import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    instruction: "Přesuňte stažené výsledky pana Horáka do jeho složky.",
    help: "Chyťte soubor a přetáhněte ho na složku ‚Pacienti – Horák Jan‘. Pozor na podobnou složku Horáková.",
    helpMobile: "Klepněte na Akce u souboru, zvolte Přesunout do… a vyberte složku ‚Pacienti – Horák Jan‘.",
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
    help: "Chyťte soubor a přetáhněte ho na složku ‚Rozpisy služeb‘ (ne do archivu).",
    helpMobile: "Klepněte na Akce u souboru, zvolte Přesunout do… a vyberte složku ‚Rozpisy služeb‘.",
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
    help: "Chyťte soubor a přetáhněte ho na složku ‚Školení‘ (ne ‚Školení – testy‘).",
    helpMobile: "Klepněte na Akce u souboru, zvolte Přesunout do… a vyberte složku ‚Školení‘.",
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
