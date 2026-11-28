// How a workplace can reach the next readiness stage. Content only, no I/O.
// "skills" paraphrase official DigComp 3.0 competence statements (Section 3); `cs` is the statement id,
// so anyone can look up the exact English wording. Source: Cosgrove & Cachia, DigComp 3.0, JRC144121,
// 2025, https://data.europa.eu/doi/10.2760/0001149 (CC BY 4.0). Condensed copy: docs/reference/digcomp-3.0.md
import type { AreaId } from "@/assessment/types";
import type { StageGap } from "./evaluate";
import type { CriterionLevel } from "./stages";

export const DIGCOMP_CITATION =
  "Cosgrove, J., Cachia, R.: DigComp 3.0 – European Digital Competence Framework, 5. vydání. Joint Research Centre, Evropská komise, 2025. JRC144121.";
export const DIGCOMP_URL = "https://data.europa.eu/doi/10.2760/0001149";

/** Stages only use these three levels (see stages.ts); a higher one is planned as "advanced". */
export type PlanLevel = Exclude<CriterionLevel, "highly_advanced">;

export type Skill = { cs: string; textCs: string };

/** What people at this level should manage, per area. Two or three statements each, picked for hospital work. */
export const SKILLS: Record<AreaId, Record<PlanLevel, Skill[]>> = {
  1: {
    basic: [
      { cs: "CS1.1.04", textCs: "vyhledat informaci a hledání upřesnit" },
      {
        cs: "CS1.2.06",
        textCs: "jednoduše posoudit, zda je zdroj informace důvěryhodný",
      },
      { cs: "CS1.3.03", textCs: "uložit, najít, přesunout a smazat soubor" },
    ],
    intermediate: [
      {
        cs: "CS1.1.08",
        textCs: "převést, co hledám, na dobrý dotaz a výsledky zúžit",
      },
      {
        cs: "CS1.2.10",
        textCs: "vědět, že výstup umělé inteligence může znít věrohodně a přesto být chybný, a ověřit ho",
      },
      {
        cs: "CS1.3.07",
        textCs: "pojmenovávat soubory a řadit je do složek podle dohodnutých pravidel",
      },
    ],
    advanced: [
      { cs: "CS1.2.17", textCs: "důkladně ověřit informaci z více zdrojů" },
      { cs: "CS1.1.11", textCs: "pomáhat kolegům s hledáním informací" },
    ],
  },
  2: {
    basic: [
      { cs: "CS2.1.01", textCs: "používat základní funkce e-mailu a zpráv" },
      {
        cs: "CS2.2.06",
        textCs: "jednoduše sdílet dokument se správnými lidmi",
      },
      {
        cs: "CS2.4.01",
        textCs: "zapojit se do společné práce v digitálním nástroji",
      },
    ],
    intermediate: [
      {
        cs: "CS2.1.08",
        textCs: "zvolit vhodný způsob komunikace podle situace",
      },
      {
        cs: "CS2.2.07",
        textCs: "před sdílením ověřit, že je informace přesná",
      },
      { cs: "CS2.4.04", textCs: "založit a vést jednoduchý společný úkol" },
    ],
    advanced: [
      { cs: "CS2.1.15", textCs: "pomoci kolegům vybrat vhodný nástroj" },
      {
        cs: "CS2.4.10",
        textCs: "pomáhat ostatním spolupracovat v digitálních nástrojích",
      },
    ],
  },
  3: {
    basic: [
      { cs: "CS3.1.06", textCs: "vytvořit a upravit jednoduchý dokument" },
      { cs: "CS3.2.04", textCs: "upravit a naformátovat existující text" },
      {
        cs: "CS3.3.04",
        textCs: "používat a sdílet obsah podle základních pravidel",
      },
    ],
    intermediate: [
      { cs: "CS3.1.10", textCs: "pracovat efektivně, například se šablonami" },
      {
        cs: "CS3.2.06",
        textCs: "přizpůsobit dokument formátu a tomu, kdo ho bude číst",
      },
      {
        cs: "CS3.1.11",
        textCs: "dbát na to, aby byl dokument čitelný pro všechny",
      },
    ],
    advanced: [
      {
        cs: "CS3.1.13",
        textCs: "zvolit a kombinovat nástroje pro složitější dokumenty",
      },
      { cs: "CS3.1.15", textCs: "podporovat kolegy při tvorbě dokumentů" },
    ],
  },
  4: {
    basic: [
      {
        cs: "CS4.1.04",
        textCs: "zamykat obrazovku, používat silné heslo a dvoufázové ověření",
      },
      {
        cs: "CS4.2.03",
        textCs: "vědět, že podvodníci se snaží vylákat přístupové údaje",
      },
      { cs: "CS4.2.01", textCs: "opatrně zacházet s osobními údaji" },
    ],
    intermediate: [
      {
        cs: "CS4.2.14",
        textCs: "poznat podvodný e-mail (phishing) a správně na něj reagovat",
      },
      {
        cs: "CS4.2.09",
        textCs: "pečlivě chránit údaje druhých, zvlášť zranitelných lidí",
      },
      { cs: "CS4.1.06", textCs: "chránit počítač před škodlivým softwarem" },
    ],
    advanced: [
      {
        cs: "CS4.1.11",
        textCs: "pomáhat kolegům se zabezpečením (hesla, zámek obrazovky)",
      },
      { cs: "CS4.2.18", textCs: "pomáhat ostatním chránit osobní údaje" },
    ],
  },
  5: {
    basic: [
      {
        cs: "CS5.1.01",
        textCs: "vědět, že technické potíže jsou běžné a požádat o pomoc je v pořádku",
      },
      {
        cs: "CS5.1.03",
        textCs: "rozpoznat běžný problém a vyřešit ho podle návodu",
      },
      {
        cs: "CS5.4.03",
        textCs: "najít příležitost, jak se v práci s počítačem zlepšit",
      },
    ],
    intermediate: [
      { cs: "CS5.1.06", textCs: "hledat řešení problému sám, různými způsoby" },
      {
        cs: "CS5.2.06",
        textCs: "přizpůsobit si prostředí svým potřebám, například velikost písma",
      },
      {
        cs: "CS5.4.05",
        textCs: "posoudit, co už umím a co se potřebuji doučit",
      },
    ],
    advanced: [
      {
        cs: "CS5.1.09",
        textCs: "pomoci kolegům najít a vyřešit technický problém",
      },
      { cs: "CS5.4.09", textCs: "podporovat ostatní, aby si poradili sami" },
    ],
  },
};

export type Step = { textCs: string; sourceCs: string };

/** Organisational steps per target level. Suggestions for planning only: nothing is assigned to anyone. */
export const STEPS: Record<PlanLevel, Step[]> = {
  basic: [
    {
      textCs:
        "Nejdřív zkontrolujte předpoklady: má každý přístup k počítači, čas v pracovní době a někoho, kdo mu pomůže u stolu?",
      sourceCs: "DigComp 3.0, kap. 2.4.2 – předpoklady základní úrovně",
    },
    {
      textCs: "Nabídněte krátký kurz k této oblasti. Dobrovolně, v pracovní době, bez hodnocení.",
      sourceCs: "DigComp 3.0, Tab. 3 – základní úroveň: jednoduché úkoly s podporou",
    },
    {
      textCs: "Domluvte pomoc přímo u počítače, třeba od kolegy, který se přihlásil jako IT mentor.",
      sourceCs: "DigComp 3.0, CS5.1.01 – vyhledat pomoc je v pořádku",
    },
  ],
  intermediate: [
    {
      textCs: "Procvičujte na skutečných úlohách z provozu, ne na obecných příkladech. Krátce a opakovaně.",
      sourceCs: "DigComp 3.0, Tab. 3 – středně pokročilá úroveň: samostatně řešit jasně zadané úkoly",
    },
    {
      textCs: "Připravte jednoduché návody krok za krokem, které leží u počítače nebo na intranetu.",
      sourceCs: "DigComp 3.0, CS5.1.06 – samostatně hledat řešení",
    },
  ],
  advanced: [
    {
      textCs: "Podpořte IT mentory: dejte jim čas pomáhat kolegům. Stupeň 7 je o lidech, kteří umějí vést ostatní.",
      sourceCs: "DigComp 3.0, Tab. 3 – pokročilá úroveň: vést ostatní, je-li potřeba",
    },
  ],
};

export type AreaPlan = { area: AreaId; gaps: StageGap[]; level: PlanLevel };

/** Gaps grouped by area, in the order the gaps come (biggest shortfall first). Lowest level wins per area. */
export function plansByArea(gaps: StageGap[]): AreaPlan[] {
  const order: PlanLevel[] = ["basic", "intermediate", "advanced"];
  const plan = (l: CriterionLevel): PlanLevel => (l === "highly_advanced" ? "advanced" : l);
  const byArea = new Map<AreaId, StageGap[]>();
  for (const g of gaps) byArea.set(g.area, [...(byArea.get(g.area) ?? []), g]);
  return [...byArea].map(([area, list]) => ({
    area,
    gaps: list,
    level: list.map((g) => plan(g.minLevel)).sort((a, b) => order.indexOf(a) - order.indexOf(b))[0],
  }));
}
