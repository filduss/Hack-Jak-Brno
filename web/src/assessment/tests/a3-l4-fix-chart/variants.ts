import type { VariantData } from "./score";

const rows = (pairs: [string, number][]) => pairs.map(([label, value]) => ({ label, value }));

export const VARIANTS: VariantData[] = [
  {
    unit: "počet pádů",
    correctYear: "2026",
    data: rows([["VII", 42], ["VIII", 45], ["IX", 44], ["X", 47], ["XI", 46], ["XII", 48]]),
    initial: { type: "bar", yMin: "auto", sort: "value", title: "Pády pacientů, 2. pololetí 2026", showValues: false },
    problems: ["truncatedAxis", "unsortedTime"],
  },
  {
    unit: "minuty",
    correctYear: "2026",
    data: rows([["VII", 38], ["VIII", 41], ["IX", 47], ["X", 52], ["XI", 49], ["XII", 55]]),
    initial: { type: "pie", yMin: "auto", sort: "chrono", title: "Průměrná doba čekání na urgentním příjmu, 2. pololetí 2025", showValues: true },
    problems: ["pieTimeSeries", "wrongTitle"],
  },
  {
    unit: "% úplných záznamů",
    correctYear: "2026",
    data: rows([["T40", 82], ["T41", 85], ["T42", 84], ["T43", 88], ["T44", 90], ["T45", 91]]),
    initial: { type: "bar", yMin: "auto", sort: "chrono", title: "Úplnost ošetřovatelské dokumentace po týdnech, 2025", showValues: false },
    problems: ["truncatedAxis", "wrongTitle"],
  },
];
