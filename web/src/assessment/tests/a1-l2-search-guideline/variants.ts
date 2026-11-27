import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    instruction: "Najděte platnou verzi standardu ‚Hygiena rukou‘ a otevřete ji.",
    keyword: "hygiena",
    docs: [
      { id: "d1", title: "Hygiena rukou – standard SOP-07, verze 3", type: "standard", state: "archive", date: "05/2024", sortKey: "2024-05", author: "Oddělení kvality", role: "archived", relevance: 1 },
      { id: "d2", title: "Hygiena rukou – školení pro nové zaměstnance", type: "presentation", state: "valid", date: "01/2026", sortKey: "2026-01", author: "Oddělení kvality", role: "related", relevance: 2 },
      { id: "d3", title: "Hygiena rukou – standard SOP-07, verze 5 (návrh)", type: "standard", state: "draft", date: "10/2026", sortKey: "2026-10", author: "Oddělení kvality", role: "draft", relevance: 3 },
      { id: "d4", title: "Hygiena rukou – standard SOP-07, verze 4", type: "standard", state: "valid", date: "03/2026", sortKey: "2026-03", author: "Oddělení kvality", role: "correct", relevance: 4 },
      { id: "d5", title: "Kontrola hygieny rukou – formulář auditu", type: "form", state: "valid", date: "06/2025", sortKey: "2025-06", author: "Oddělení kvality", role: "related", relevance: 5 },
      { id: "d6", title: "Hygiena prostředí – úklid pokojů", type: "standard", state: "valid", date: "02/2026", sortKey: "2026-02", author: "Oddělení kvality", role: "other", relevance: 6 },
      { id: "d7", title: "Hygiena rukou – standard SOP-07, verze 2", type: "standard", state: "archive", date: "2021", sortKey: "2021-01", author: "Oddělení kvality", role: "archived", relevance: 7 },
      { id: "d8", title: "Hygienické minimum v kuchyňkách", type: "presentation", state: "archive", date: "2023", sortKey: "2023-01", author: "Oddělení kvality", role: "other", relevance: 8 },
    ],
  },
  {
    instruction: "Najděte platnou verzi standardu ‚Prevence pádů pacientů‘ a otevřete ji.",
    keyword: "pád",
    docs: [
      { id: "d1", title: "Prevence pádů – plakát pro pokoje", type: "presentation", state: "valid", date: "02/2026", sortKey: "2026-02", author: "Oddělení kvality", role: "related", relevance: 1 },
      { id: "d2", title: "Prevence pádů pacientů – standard SOP-12, verze 1", type: "standard", state: "archive", date: "2022", sortKey: "2022-01", author: "Oddělení kvality", role: "archived", relevance: 2 },
      { id: "d3", title: "Pádová hlášení – archiv 2022", type: "form", state: "archive", date: "2022", sortKey: "2022-06", author: "Oddělení kvality", role: "other", relevance: 3 },
      { id: "d4", title: "Prevence pádů pacientů – standard SOP-12, verze 2", type: "standard", state: "valid", date: "04/2026", sortKey: "2026-04", author: "Oddělení kvality", role: "correct", relevance: 4 },
      { id: "d5", title: "Prevence pádů pacientů – standard SOP-12, verze 3 (návrh)", type: "standard", state: "draft", date: "11/2026", sortKey: "2026-11", author: "Oddělení kvality", role: "draft", relevance: 5 },
      { id: "d6", title: "Hodnocení rizika pádu – formulář", type: "form", state: "valid", date: "01/2026", sortKey: "2026-01", author: "Oddělení kvality", role: "related", relevance: 6 },
      { id: "d7", title: "Prevence pádů pacientů – standard SOP-12, verze 0", type: "standard", state: "archive", date: "2019", sortKey: "2019-01", author: "Oddělení kvality", role: "archived", relevance: 7 },
      { id: "d8", title: "Prevence pádů v domácí péči – leták pro rodiny", type: "presentation", state: "valid", date: "2025", sortKey: "2025-01", author: "Oddělení kvality", role: "other", relevance: 8 },
    ],
  },
  {
    instruction: "Najděte platnou verzi standardu ‚Podávání transfuze‘ a otevřete ji.",
    keyword: "transfuz",
    docs: [
      { id: "d1", title: "Podávání transfuze – standard SOP-21, verze 7 (návrh)", type: "standard", state: "draft", date: "11/2026", sortKey: "2026-11", author: "Oddělení kvality", role: "draft", relevance: 1 },
      { id: "d2", title: "Transfuze – školení sester", type: "presentation", state: "valid", date: "03/2026", sortKey: "2026-03", author: "Oddělení kvality", role: "related", relevance: 2 },
      { id: "d3", title: "Podávání transfuze – standard SOP-21, verze 5", type: "standard", state: "archive", date: "2024", sortKey: "2024-01", author: "Oddělení kvality", role: "archived", relevance: 3 },
      { id: "d4", title: "Podávání transfuze – standard SOP-21, verze 6", type: "standard", state: "valid", date: "09/2026", sortKey: "2026-09", author: "Oddělení kvality", role: "correct", relevance: 4 },
      { id: "d5", title: "Odběr krve před transfuzí – standard", type: "standard", state: "valid", date: "05/2026", sortKey: "2026-05", author: "Oddělení kvality", role: "other", relevance: 5 },
      { id: "d6", title: "Záznam o podání transfuze – formulář", type: "form", state: "valid", date: "01/2026", sortKey: "2026-01", author: "Oddělení kvality", role: "related", relevance: 6 },
      { id: "d7", title: "Podávání transfuze – standard SOP-21, verze 4", type: "standard", state: "archive", date: "2021", sortKey: "2021-01", author: "Oddělení kvality", role: "archived", relevance: 7 },
      { id: "d8", title: "Transfuzní služba – kontakty", type: "presentation", state: "valid", date: "2025", sortKey: "2025-01", author: "Oddělení kvality", role: "other", relevance: 8 },
    ],
  },
];
