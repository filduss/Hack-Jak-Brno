import type { Role } from "../../test-types";
import type { Row, VariantData } from "./score";

const r = (a: string, b: string, value: number): Row => ({ a, b, value });

// Invented patients, staff and stock. No value equals the threshold, so "nad / pod" is unambiguous.
// Every variant highlights 4 of 10 rows, with one value just under/over the line as a near miss.
export const CLINICAL: VariantData[] = [
  {
    skin: "clinical",
    file: "Teploty_INT-A.xlsx",
    headers: { A: "Pacient", B: "Pokoj", C: "Teplota (°C)" },
    rows: [r("Horák J.", "101", 36.8), r("Kratochvíl K.", "101", 38.6), r("Beneš M.", "102", 37.2), r("Šindelářová V.", "102", 39.1), r("Novotná A.", "103", 36.5), r("Dvořák P.", "103", 37.9), r("Malá E.", "104", 38.3), r("Krejčí O.", "104", 36.9), r("Veselý T.", "105", 37.4), r("Pokorná L.", "105", 38.9)],
    op: "gt",
    threshold: 38,
    phrase: "teploty nad 38\u00a0°C",
  },
  {
    skin: "clinical",
    file: "Glykemie_rano.xlsx",
    headers: { A: "Pacient", B: "Pokoj", C: "Glykémie (mmol/l)" },
    rows: [r("Horák J.", "201", 6.2), r("Kratochvíl K.", "201", 11.4), r("Beneš M.", "202", 8.9), r("Šindelářová V.", "202", 13), r("Novotná A.", "203", 5.4), r("Dvořák P.", "203", 9.8), r("Malá E.", "204", 10.6), r("Krejčí O.", "204", 7.1), r("Veselý T.", "205", 12.2), r("Pokorná L.", "205", 8.4)],
    op: "gt",
    threshold: 10,
    phrase: "glykémie nad 10\u00a0mmol/l",
  },
  {
    skin: "clinical",
    file: "Saturace_noc.xlsx",
    headers: { A: "Pacient", B: "Pokoj", C: "Saturace (%)" },
    rows: [r("Horák J.", "301", 96), r("Kratochvíl K.", "301", 89), r("Beneš M.", "302", 94), r("Šindelářová V.", "302", 97), r("Novotná A.", "303", 91), r("Dvořák P.", "303", 93), r("Malá E.", "304", 88), r("Krejčí O.", "304", 95), r("Veselý T.", "305", 98), r("Pokorná L.", "305", 90)],
    op: "lt",
    threshold: 92,
    phrase: "saturace pod 92\u00a0%",
  },
];

export const ADMIN: VariantData[] = [
  {
    skin: "admin",
    file: "Prescasy_listopad.xlsx",
    headers: { A: "Zaměstnanec", B: "Oddělení", C: "Přesčasy (h)" },
    rows: [r("Svobodová J.", "INT-A", 12), r("Malý P.", "INT-A", 24), r("Králová E.", "CHIR", 8), r("Novotný T.", "CHIR", 31), r("Dvořáková M.", "GER", 19), r("Horáková E.", "GER", 22), r("Bureš T.", "KARD", 5), r("Marešová L.", "NEUR", 27), r("Marková P.", "NUTR", 16), r("Kopecký R.", "ADM", 18)],
    op: "gt",
    threshold: 20,
    phrase: "přesčasy nad 20\u00a0hodin",
  },
  {
    skin: "admin",
    file: "Sklad_stav.xlsx",
    headers: { A: "Položka", B: "Kód", C: "Na skladě (ks)" },
    rows: [r("Rukavice M", "ZM-101", 45), r("Rukavice L", "ZM-102", 6), r("Roušky", "ZM-110", 120), r("Obvazy 10 cm", "ZM-205", 3), r("Náplasti", "ZM-210", 18), r("Stříkačky 5 ml", "ZM-301", 9), r("Jehly 0,8", "ZM-305", 64), r("Dezinfekce 1 l", "ZM-401", 2), r("Buničina", "ZM-450", 25), r("Teploměry", "ZM-501", 14)],
    op: "lt",
    threshold: 10,
    phrase: "zásoby pod 10\u00a0kusů",
  },
  {
    skin: "admin",
    file: "Cekaci_doby.xlsx",
    headers: { A: "Ambulance", B: "Pavilon", C: "Čekání (min)" },
    rows: [r("Interní", "A", 18), r("Chirurgická", "B", 42), r("Kardiologická", "C", 25), r("Neurologická", "C", 35), r("Kožní", "D", 12), r("Oční", "D", 29), r("Ortopedická", "B", 51), r("ORL", "E", 22), r("Urologická", "E", 33), r("Diabetologická", "A", 27)],
    op: "gt",
    threshold: 30,
    phrase: "čekací doby nad 30\u00a0minut",
  },
];

export const isClinical = (role: Role) => role === "medical" || role === "nonmedical";
export const getVariant = (variant: number, role: Role) => (isClinical(role) ? CLINICAL[variant] : ADMIN[variant]);
