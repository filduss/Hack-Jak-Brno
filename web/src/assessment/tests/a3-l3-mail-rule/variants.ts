import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    instruction: "Nastavte pravidlo: e-maily z laboratoře s předmětem ‚KRITICKÁ HODNOTA‘ označit červeně a hned upozornit.",
    help: "Podmínka 1: Odesílatel obsahuje ‚laborator‘. Podmínka 2: Předmět obsahuje ‚KRITICKÁ HODNOTA‘. Pak zaškrtněte Označit barvou (červená) a Zobrazit upozornění. Náhled ukáže, které zprávy pravidlo zachytí.",
    required: { flagColor: "red", alert: true },
    keyed: ["m1", "m3"],
    inbox: [
      { id: "m1", from: "laborator@fnbrno.cz", subject: "KRITICKÁ HODNOTA – draslík, pokoj 4", body: "Draslík 6,8 mmol/l." },
      { id: "m2", from: "laborator@fnbrno.cz", subject: "Výsledky – běžná kontrola", body: "Výsledky v příloze." },
      { id: "m3", from: "laborator@fnbrno.cz", subject: "KRITICKÁ HODNOTA – troponin, pokoj 9", body: "Troponin zvýšen." },
      { id: "m4", from: "jidelna@fnbrno.cz", subject: "Jídelníček na příští týden", body: "Nabídka obědů je v příloze." },
      { id: "m5", from: "jana.svobodova@fnbrno.cz", subject: "Fwd: KRITICKÁ HODNOTA – jen pro info", body: "Přeposílám pro info." },
      { id: "m6", from: "it@fnbrno.cz", subject: "Odstávka NIS v sobotu", body: "Systém nebude dostupný." },
    ],
  },
  {
    instruction: "Nastavte pravidlo: e-maily z transfuzní stanice s předmětem ‚URGENTNÍ‘ přesunout do složky Transfuze a hned upozornit.",
    help: "Podmínka 1: Odesílatel obsahuje ‚transfuzni‘. Podmínka 2: Předmět obsahuje ‚URGENTNÍ‘. Pak zaškrtněte Přesunout do složky (Transfuze) a Zobrazit upozornění. Náhled ukáže, které zprávy pravidlo zachytí.",
    required: { moveFolder: "transfuze", alert: true },
    keyed: ["m1", "m3"],
    inbox: [
      { id: "m1", from: "transfuzni@fnbrno.cz", subject: "URGENTNÍ – krev pro pokoj 3 připravena", body: "Vyzvedněte na stanici." },
      { id: "m2", from: "transfuzni@fnbrno.cz", subject: "Týdenní statistika", body: "Souhrn za týden." },
      { id: "m3", from: "transfuzni@fnbrno.cz", subject: "URGENTNÍ – chybí podpis na žádance", body: "Doplňte podpis." },
      { id: "m4", from: "jidelna@fnbrno.cz", subject: "URGENTNÍ: změna jídelníčku", body: "Místo řízku bude guláš." },
      { id: "m5", from: "it@fnbrno.cz", subject: "Aktualizace NIS", body: "Nová verze od pondělí." },
      { id: "m6", from: "petr.maly@fnbrno.cz", subject: "Rozpis na víkend", body: "Rozpis je v příloze." },
    ],
  },
  {
    instruction: "Nastavte pravidlo: e-maily od podpory NIS s předmětem ‚ODSTÁVKA‘ označit oranžově a přesunout do složky NIS.",
    help: "Podmínka 1: Odesílatel obsahuje ‚nis-podpora‘. Podmínka 2: Předmět obsahuje ‚ODSTÁVKA‘. Pak zaškrtněte Označit barvou (oranžová) a Přesunout do složky (NIS). Náhled ukáže, které zprávy pravidlo zachytí.",
    required: { flagColor: "orange", moveFolder: "nis" },
    keyed: ["m1", "m3"],
    inbox: [
      { id: "m1", from: "nis-podpora@fnbrno.cz", subject: "ODSTÁVKA NIS – sobota 6:00–8:00", body: "Systém bude nedostupný." },
      { id: "m2", from: "nis-podpora@fnbrno.cz", subject: "Tip týdne: klávesové zkratky", body: "Ctrl+S ukládá záznam." },
      { id: "m3", from: "nis-podpora@fnbrno.cz", subject: "ODSTÁVKA – laboratorní modul", body: "Modul bude vypnutý." },
      { id: "m4", from: "zpravodaj@fnbrno.cz", subject: "Zpravodaj FN, prosinec", body: "…plánovaná odstávka NIS…" },
      { id: "m5", from: "it@fnbrno.cz", subject: "Plánovaná ODSTÁVKA tiskáren", body: "Tiskárny nebudou dostupné." },
      { id: "m6", from: "marie.dvorakova@fnbrno.cz", subject: "Oběd?", body: "Půjdeme v poledne?" },
    ],
  },
];
