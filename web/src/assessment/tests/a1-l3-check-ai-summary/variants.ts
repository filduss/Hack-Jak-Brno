import type { VariantData } from "./score";

// Everyday workplace tables anyone in the hospital understands (hand-test finding 2026-11-28: lab values
// confused non-clinical staff). Each variant: 5 AI sentences, exactly 2 of them contradict the table.
export const VARIANTS: VariantData[] = [
  {
    file: "Spotreba_materialu_listopad.xlsx",
    title: "Spotřeba materiálu na oddělení – listopad",
    columns: ["Položka", "Spotřeba", "Oproti říjnu"],
    rows: [
      { id: "r1", label: "Rukavice (balení)", a: "120", b: "více o 20" },
      { id: "r2", label: "Roušky (kusy)", a: "300", b: "méně o 50" },
      { id: "r3", label: "Dezinfekce (litry)", a: "18", b: "stejně" },
      { id: "r4", label: "Papírové ručníky (balení)", a: "45", b: "více o 5" },
      { id: "r5", label: "Kancelářský papír (balíky)", a: "12", b: "méně o 3" },
      { id: "r6", label: "Toner do tiskárny (kusy)", a: "2", b: "stejně" },
    ],
    sentences: [
      { id: "s1", text: "Nejvíc se spotřebovalo roušek, celkem 300 kusů.", wrong: false, rowId: "r2" },
      { id: "s2", text: "Spotřeba rukavic oproti říjnu klesla.", wrong: true, rowId: "r1" },
      { id: "s3", text: "Dezinfekce se spotřebovalo stejně jako v říjnu.", wrong: false, rowId: "r3" },
      { id: "s4", text: "Kancelářského papíru se spotřebovalo víc než v říjnu.", wrong: true, rowId: "r5" },
      { id: "s5", text: "Toneru se spotřebovaly 2 kusy.", wrong: false, rowId: "r6" },
    ],
  },
  {
    file: "Kurzy_ucast_podzim.xlsx",
    title: "Účast na kurzech pro zaměstnance – podzim",
    columns: ["Kurz", "Přihlášeno", "Přišlo"],
    rows: [
      { id: "r1", label: "Práce s e-mailem", a: "24", b: "20" },
      { id: "r2", label: "Nový program pro objednávky", a: "30", b: "28" },
      { id: "r3", label: "Bezpečnost na internetu", a: "18", b: "9" },
      { id: "r4", label: "Tabulky pro začátečníky", a: "12", b: "12" },
      { id: "r5", label: "První pomoc", a: "40", b: "35" },
      { id: "r6", label: "Ochrana osobních údajů", a: "22", b: "21" },
    ],
    sentences: [
      { id: "s1", text: "Nejvíc lidí se přihlásilo na Nový program pro objednávky.", wrong: true, rowId: "r5" },
      { id: "s2", text: "Na kurz Tabulky pro začátečníky přišli všichni přihlášení.", wrong: false, rowId: "r4" },
      { id: "s3", text: "Na kurz Bezpečnost na internetu přišla jen polovina přihlášených.", wrong: false, rowId: "r3" },
      { id: "s4", text: "Kurzu Práce s e-mailem se zúčastnilo 24 lidí.", wrong: true, rowId: "r1" },
      { id: "s5", text: "Na Ochranu osobních údajů nepřišel jen jeden přihlášený.", wrong: false, rowId: "r6" },
    ],
  },
  {
    file: "Hlaseni_zavad_tyden_48.xlsx",
    title: "Nahlášené závady v budově – 48. týden",
    columns: ["Den", "Nahlášeno", "Opraveno"],
    rows: [
      { id: "r1", label: "Pondělí", a: "8", b: "6" },
      { id: "r2", label: "Úterý", a: "5", b: "5" },
      { id: "r3", label: "Středa", a: "12", b: "7" },
      { id: "r4", label: "Čtvrtek", a: "4", b: "4" },
      { id: "r5", label: "Pátek", a: "9", b: "8" },
      { id: "r6", label: "Sobota", a: "2", b: "2" },
    ],
    sentences: [
      { id: "s1", text: "Nejvíc závad lidé nahlásili ve středu.", wrong: false, rowId: "r3" },
      { id: "s2", text: "V úterý se opravily všechny nahlášené závady.", wrong: false, rowId: "r2" },
      { id: "s3", text: "Ve čtvrtek nikdo žádnou závadu nenahlásil.", wrong: true, rowId: "r4" },
      { id: "s4", text: "V pátek zůstala neopravená jedna závada.", wrong: false, rowId: "r5" },
      { id: "s5", text: "Ve středu se opravily všechny nahlášené závady.", wrong: true, rowId: "r3" },
    ],
  },
];
