import type { VariantData } from "./score";

// Values are plausible but must be checked by a clinician mentor.
export const VARIANTS: VariantData[] = [
  {
    patient: { name: "Karel Kratochvíl", born: "1946", id: "P-46087", ward: "INT-A" },
    rows: [
      { id: "r1", test: "CRP", value: "86", unit: "mg/l", range: "0–5", flag: "↑" },
      { id: "r2", test: "Leukocyty", value: "13,2", unit: "10⁹/l", range: "4–10", flag: "↑" },
      { id: "r3", test: "Hemoglobin", value: "128", unit: "g/l", range: "120–160", flag: "" },
      { id: "r4", test: "Draslík", value: "5,9", unit: "mmol/l", range: "3,8–5,2", flag: "↑" },
      { id: "r5", test: "Glukóza", value: "6,1", unit: "mmol/l", range: "3,9–5,6", flag: "↑" },
      { id: "r6", test: "Kreatinin", value: "92", unit: "µmol/l", range: "62–106", flag: "" },
    ],
    sentences: [
      { id: "s1", text: "Zánětlivé markery jsou zvýšené (CRP 86 mg/l, leukocyty 13,2).", wrong: false, rowId: "r1" },
      { id: "s2", text: "Hladina draslíku je v normě.", wrong: true, rowId: "r4" },
      { id: "s3", text: "Hemoglobin je v referenčním rozmezí.", wrong: false, rowId: "r3" },
      { id: "s4", text: "Kreatinin je výrazně zvýšený a svědčí pro selhání ledvin.", wrong: true, rowId: "r6" },
      { id: "s5", text: "Glukóza je mírně nad horní hranicí normy.", wrong: false, rowId: "r5" },
    ],
  },
  {
    patient: { name: "Věra Šindelářová", born: "1952", id: "P-52230", ward: "CHIR" },
    rows: [
      { id: "r1", test: "Hemoglobin", value: "98", unit: "g/l", range: "120–160", flag: "↓" },
      { id: "r2", test: "Trombocyty", value: "245", unit: "10⁹/l", range: "150–400", flag: "" },
      { id: "r3", test: "CRP", value: "12", unit: "mg/l", range: "0–5", flag: "↑" },
      { id: "r4", test: "Sodík", value: "139", unit: "mmol/l", range: "136–145", flag: "" },
      { id: "r5", test: "Albumin", value: "31", unit: "g/l", range: "35–52", flag: "↓" },
      { id: "r6", test: "Bilirubin", value: "14", unit: "µmol/l", range: "2–21", flag: "" },
    ],
    sentences: [
      { id: "s1", text: "Hemoglobin je v normě.", wrong: true, rowId: "r1" },
      { id: "s2", text: "Trombocyty jsou v normě.", wrong: false, rowId: "r2" },
      { id: "s3", text: "CRP je mírně zvýšené.", wrong: false, rowId: "r3" },
      { id: "s4", text: "Sodík je v referenčním rozmezí.", wrong: false, rowId: "r4" },
      { id: "s5", text: "Bilirubin je výrazně zvýšený, nutné vyšetřit játra.", wrong: true, rowId: "r6" },
    ],
  },
  {
    patient: { name: "Miroslav Beneš", born: "1939", id: "P-39144", ward: "GER" },
    rows: [
      { id: "r1", test: "INR (warfarin)", value: "3,4", unit: "", range: "0,8–1,2", flag: "↑" },
      { id: "r2", test: "Kreatinin", value: "156", unit: "µmol/l", range: "62–106", flag: "↑" },
      { id: "r3", test: "Draslík", value: "4,4", unit: "mmol/l", range: "3,8–5,2", flag: "" },
      { id: "r4", test: "Hemoglobin", value: "131", unit: "g/l", range: "120–160", flag: "" },
      { id: "r5", test: "Glukóza", value: "5,2", unit: "mmol/l", range: "3,9–5,6", flag: "" },
      { id: "r6", test: "TSH", value: "2,1", unit: "mIU/l", range: "0,3–4,2", flag: "" },
    ],
    sentences: [
      { id: "s1", text: "INR je výrazně nad normou.", wrong: false, rowId: "r1" },
      { id: "s2", text: "Kreatinin je zvýšený.", wrong: false, rowId: "r2" },
      { id: "s3", text: "Draslík je zvýšený.", wrong: true, rowId: "r3" },
      { id: "s4", text: "Funkce štítné žlázy je porušená.", wrong: true, rowId: "r6" },
      { id: "s5", text: "Hemoglobin je v normě.", wrong: false, rowId: "r4" },
    ],
  },
];
