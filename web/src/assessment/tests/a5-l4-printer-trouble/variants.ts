import type { Role } from "../../test-types";
import type { Cause, DocData, VariantData } from "./score";

// Invented documents, printers and staff logins. The stuck job always belongs to someone else.
// The cause depends on the variant number only, so every role meets the same three problems.
export const CLINICAL: DocData[] = [
  {
    skin: "clinical",
    app: "NIS – Propouštěcí zpráva",
    docTitle: "Propouštěcí zpráva",
    docLines: ["Pacient propuštěn do domácí péče v dobrém stavu.", "Kontrola u praktického lékaře do 7 dnů.", "Medikace beze změny."],
    docFile: "Propouštěcí zpráva – J. Horák",
    pages: 2,
    printer: "INT-A Sesterna",
    otherPrinter: "CHIR Sesterna 2",
    stuck: { name: "Rozpis_sluzeb_prosinec.xlsx", owner: "novakova.m", pages: 3 },
    done: { name: "Ordinace_lekare.pdf", owner: "maly.p", pages: 1 },
  },
  {
    skin: "clinical",
    app: "NIS – Laboratorní výsledky",
    docTitle: "Laboratorní výsledky",
    docLines: ["Krevní obraz a biochemie ze dne 27. 11. 2026.", "CRP 12 mg/l, leukocyty 8,4.", "Hodnoty k vizitě."],
    docFile: "Výsledky – K. Kratochvíl",
    pages: 1,
    printer: "INT-A Pracovna lékařů",
    otherPrinter: "NEURO Pracovna lékařů",
    stuck: { name: "Standard_osetrovatelske_pece.pdf", owner: "dvorak.l", pages: 42 },
    done: { name: "Seznam_pacientu.docx", owner: "svobodova.j", pages: 1 },
  },
  {
    skin: "clinical",
    app: "NIS – Ošetřovatelský plán",
    docTitle: "Ošetřovatelský plán",
    docLines: ["Polohování po 2 hodinách.", "Kontrola hydratace a příjmu tekutin.", "Hodnocení bolesti každou směnu."],
    docFile: "Ošetřovatelský plán – V. Šindelářová",
    pages: 2,
    printer: "CHIR Sesterna 2",
    otherPrinter: "INT-B Sesterna",
    stuck: { name: "Objednavka_materialu.docx", owner: "horakova.e", pages: 2 },
    done: { name: "Teplotni_tabulka.pdf", owner: "kral.t", pages: 1 },
  },
];

export const ADMIN: DocData[] = [
  {
    skin: "admin",
    app: "Tabulky – Přehled objednávek",
    docTitle: "Přehled objednávek – listopad",
    docLines: ["Zdravotnický materiál: 48 položek.", "Kancelářské potřeby: 12 položek.", "Celkem k proplacení: 186 400 Kč."],
    docFile: "Prehled_objednavek_listopad.xlsx",
    pages: 2,
    printer: "ADM Kancelář 1",
    otherPrinter: "EKON Kancelář 4",
    stuck: { name: "Smlouva_dodavatel_skeny.pdf", owner: "kralova.e", pages: 38 },
    done: { name: "Pozvanka_porada.docx", owner: "novotny.t", pages: 1 },
  },
  {
    skin: "admin",
    app: "Dokumenty – Docházka prosinec",
    docTitle: "Docházka – prosinec",
    docLines: ["Souhrn odpracovaných hodin oddělení INT-A.", "Přesčasy ke schválení: 3 zaměstnanci.", "Podpis vedoucího: ____"],
    docFile: "Dochazka_prosinec.docx",
    pages: 1,
    printer: "ADM Chodba – multifunkce",
    otherPrinter: "PERS Chodba – multifunkce",
    stuck: { name: "Rozpocet_2027_navrh.xlsx", owner: "dvorakova.m", pages: 5 },
    done: { name: "Faktura_2026-117.pdf", owner: "svobodova.j", pages: 1 },
  },
  {
    skin: "admin",
    app: "Dokumenty – Faktura 2026-118",
    docTitle: "Faktura 2026-118",
    docLines: ["Dodavatel: Zdravotnické potřeby, s. r. o.", "Splatnost: 14. 12. 2026.", "Částka: 24 860 Kč."],
    docFile: "Faktura_2026-118.pdf",
    pages: 1,
    printer: "ADM Kancelář 2",
    otherPrinter: "EKON Kancelář 4",
    stuck: { name: "Prezentace_NIS_skoleni.pptx", owner: "novotny.t", pages: 24 },
    done: { name: "Rozpis_sluzeb.xlsx", owner: "kralova.e", pages: 2 },
  },
];

export const isClinical = (role: Role) => role === "medical" || role === "nonmedical";
export const CAUSES: Cause[] = ["stuck", "paused", "wrongPrinter"];
// Built once, so a variant keeps its identity between renders (components list it in effect deps).
const withCause = (docs: DocData[]): VariantData[] => docs.map((d, i) => ({ ...d, cause: CAUSES[i] }));
const CLINICAL_V = withCause(CLINICAL);
const ADMIN_V = withCause(ADMIN);
export const getVariant = (variant: number, role: Role): VariantData => (isClinical(role) ? CLINICAL_V : ADMIN_V)[variant];
