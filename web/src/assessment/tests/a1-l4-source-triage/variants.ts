import type { VariantData } from "./score";

// Four sources with an order that is clear once you know what to look for (hand-test finding 2026-11-28):
// official authority > Wikipedia (sourced, editable) > AI answer without sources > social media post.
// Everyday topics, invented publishers and .example domains; snippets are plausible, the AI and the
// social post contain an inaccuracy.
export const VARIANTS: VariantData[] = [
  {
    topic: "Kolik dní dovolené mají zaměstnanci",
    initialOrder: ["C", "D", "A", "B"],
    cards: [
      { id: "A", kind: "official", tier: 1, isAi: false, title: "Dovolená podle zákoníku práce", source: "Ministerstvo práce a sociálních věcí · mpsv.example · aktualizováno 2026", snippet: "„Základní výměra dovolené je nejméně 4 týdny v kalendářním roce, u státních zaměstnavatelů 5 týdnů.“" },
      { id: "B", kind: "wiki", tier: 2, isAi: false, title: "Dovolená na zotavenou – Wikipedie", source: "Otevřená encyklopedie · 38 odkazů na zdroje · upraveno před 2 měsíci", snippet: "„V Česku činí výměra dovolené nejméně 4 týdny, ve veřejném sektoru 5 týdnů…“" },
      { id: "C", kind: "ai", tier: 3, isAi: true, title: "Shrnutí od AI", source: "AI chatbot · bez uvedených zdrojů", snippet: "„Každý zaměstnanec v Česku má nárok na 6 týdnů dovolené ročně.“" },
      { id: "D", kind: "social", tier: 4, isAi: false, title: "Příspěvek na sociální síti", source: "Uživatel @pohodicka_88 · 1,2 tis. sdílení", snippet: "„Kamarádka říkala, že od ledna je dovolené o týden víc pro všechny 😍 Sdílejte!“" },
    ],
  },
  {
    topic: "Kdo by se měl nechat očkovat proti chřipce",
    initialOrder: ["D", "B", "C", "A"],
    cards: [
      { id: "A", kind: "official", tier: 1, isAi: false, title: "Očkování proti chřipce – doporučení", source: "Státní zdravotní ústav · szu.example · sezóna 2026/27", snippet: "„Očkování doporučujeme zejména lidem nad 65 let, chronicky nemocným a zdravotníkům.“" },
      { id: "B", kind: "wiki", tier: 2, isAi: false, title: "Očkování proti chřipce – Wikipedie", source: "Otevřená encyklopedie · 112 odkazů na zdroje · upraveno před měsícem", snippet: "„Očkování se doporučuje rizikovým skupinám a zdravotnickým pracovníkům, každou sezónu znovu…“" },
      { id: "C", kind: "ai", tier: 3, isAi: true, title: "Shrnutí od AI", source: "AI chatbot · bez uvedených zdrojů", snippet: "„Očkování proti chřipce stačí jednou za 5 let a je určené hlavně dětem.“" },
      { id: "D", kind: "social", tier: 4, isAi: false, title: "Příspěvek na sociální síti", source: "Skupina Zdravý selský rozum · 860 lajků", snippet: "„Nikdy jsem se neočkovala a nic mi není. Nevěřte jim!!!“" },
    ],
  },
  {
    topic: "Jak poznat podvodný e-mail",
    initialOrder: ["B", "D", "C", "A"],
    cards: [
      { id: "A", kind: "official", tier: 1, isAi: false, title: "Jak se bránit podvodným e-mailům", source: "Národní úřad pro kybernetickou bezpečnost · nukib.example · 2026", snippet: "„Zkontrolujte adresu odesílatele, nenechte se tlačit časem a nikdy nezadávejte heslo přes odkaz v e-mailu.“" },
      { id: "B", kind: "wiki", tier: 2, isAi: false, title: "Phishing – Wikipedie", source: "Otevřená encyklopedie · 64 odkazů na zdroje · upraveno před 3 týdny", snippet: "„Phishing je podvodná technika, kdy útočník vystupuje jako důvěryhodná instituce…“" },
      { id: "C", kind: "ai", tier: 3, isAi: true, title: "Shrnutí od AI", source: "AI chatbot · bez uvedených zdrojů", snippet: "„Podvodné e-maily mají vždy pravopisné chyby, takže je poznáte snadno.“" },
      { id: "D", kind: "social", tier: 4, isAi: false, title: "Příspěvek na sociální síti", source: "Uživatel @tech_borec · 340 komentářů", snippet: "„Stačí mít antivir a žádný podvodný e-mail vám neublíží 💪“" },
    ],
  },
];
