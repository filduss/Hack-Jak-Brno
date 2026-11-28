import type { Role } from "../../test-types";
import type { VariantData } from "./score";

// Invented documents and staff logins. The stuck job always belongs to someone else.
export const CLINICAL: VariantData[] = [
  {
    skin: "clinical",
    app: "NIS – Propouštěcí zpráva",
    docTitle: "Propouštěcí zpráva",
    docLines: ["Pacient propuštěn do domácí péče v dobrém stavu.", "Kontrola u praktického lékaře do 7 dnů.", "Medikace beze změny."],
    docAccusative: "propouštěcí zprávu",
    docFile: "Propouštěcí zpráva – J. Horák",
    pages: 2,
    printer: "INT-A Sesterna",
    stuck: { name: "Rozpis_sluzeb_prosinec.xlsx", owner: "novakova.m", pages: 3 },
    done: { name: "Ordinace_lekare.pdf", owner: "maly.p", pages: 1 },
  },
  {
    skin: "clinical",
    app: "NIS – Laboratorní výsledky",
    docTitle: "Laboratorní výsledky",
    docLines: ["Krevní obraz a biochemie ze dne 27. 11. 2026.", "CRP 12 mg/l, leukocyty 8,4.", "Hodnoty k vizitě."],
    docAccusative: "laboratorní výsledky",
    docFile: "Výsledky – K. Kratochvíl",
    pages: 1,
    printer: "INT-A Pracovna lékařů",
    stuck: { name: "Standard_osetrovatelske_pece.pdf", owner: "dvorak.l", pages: 42 },
    done: { name: "Seznam_pacientu.docx", owner: "svobodova.j", pages: 1 },
  },
  {
    skin: "clinical",
    app: "NIS – Ošetřovatelský plán",
    docTitle: "Ošetřovatelský plán",
    docLines: ["Polohování po 2 hodinách.", "Kontrola hydratace a příjmu tekutin.", "Hodnocení bolesti každou směnu."],
    docAccusative: "ošetřovatelský plán",
    docFile: "Ošetřovatelský plán – V. Šindelářová",
    pages: 2,
    printer: "CHIR Sesterna 2",
    stuck: { name: "Objednavka_materialu.docx", owner: "horakova.e", pages: 2 },
    done: { name: "Teplotni_tabulka.pdf", owner: "kral.t", pages: 1 },
  },
];

export const ADMIN: VariantData[] = [
  {
    skin: "admin",
    app: "Tabulky – Přehled objednávek",
    docTitle: "Přehled objednávek – listopad",
    docLines: ["Zdravotnický materiál: 48 položek.", "Kancelářské potřeby: 12 položek.", "Celkem k proplacení: 186 400 Kč."],
    docAccusative: "přehled objednávek",
    docFile: "Prehled_objednavek_listopad.xlsx",
    pages: 2,
    printer: "ADM Kancelář 1",
    stuck: { name: "Smlouva_dodavatel_skeny.pdf", owner: "kralova.e", pages: 38 },
    done: { name: "Pozvanka_porada.docx", owner: "novotny.t", pages: 1 },
  },
  {
    skin: "admin",
    app: "Dokumenty – Docházka prosinec",
    docTitle: "Docházka – prosinec",
    docLines: ["Souhrn odpracovaných hodin oddělení INT-A.", "Přesčasy ke schválení: 3 zaměstnanci.", "Podpis vedoucího: ____"],
    docAccusative: "docházku za prosinec",
    docFile: "Dochazka_prosinec.docx",
    pages: 1,
    printer: "ADM Chodba – multifunkce",
    stuck: { name: "Rozpocet_2027_navrh.xlsx", owner: "dvorakova.m", pages: 5 },
    done: { name: "Faktura_2026-117.pdf", owner: "svobodova.j", pages: 1 },
  },
  {
    skin: "admin",
    app: "Dokumenty – Faktura 2026-118",
    docTitle: "Faktura 2026-118",
    docLines: ["Dodavatel: Zdravotnické potřeby, s. r. o.", "Splatnost: 14. 12. 2026.", "Částka: 24 860 Kč."],
    docAccusative: "fakturu",
    docFile: "Faktura_2026-118.pdf",
    pages: 1,
    printer: "ADM Kancelář 2",
    stuck: { name: "Prezentace_NIS_skoleni.pptx", owner: "novotny.t", pages: 24 },
    done: { name: "Rozpis_sluzeb.xlsx", owner: "kralova.e", pages: 2 },
  },
];

export const isClinical = (role: Role) => role === "medical" || role === "nonmedical";
export const getVariant = (variant: number, role: Role) => (isClinical(role) ? CLINICAL[variant] : ADMIN[variant]);
