import type { VariantData } from "./score";

// All publishers and URLs are invented (.example).
export const VARIANTS: VariantData[] = [
  {
    topic: "Přechod na nový dezinfekční gel na rukou",
    initialOrder: ["E", "C", "D", "A", "B"],
    cards: [
      { id: "A", icon: "🏛", title: "Doporučený postup hygieny rukou", source: "Národní autorita veřejného zdraví · nzv.example · 2025", snippet: "„Dezinfekce rukou přípravkem na bázi alkoholu je preferovanou metodou…“", tier: 1, isAi: false },
      { id: "B", icon: "📚", title: "Systematický přehled: alkoholové dezinfekce v nemocnicích", source: "Recenzovaný odborný časopis · 2024", snippet: "„Analýza 32 studií ukazuje srovnatelnou účinnost hlavních typů gelů…“", tier: 1, isAi: false },
      { id: "C", icon: "🏷", title: "Nový gel UltraSan zabije 99,99 % mikrobů!", source: "Výrobce UltraSan · ultrasan.example · 2026", snippet: "„Jediný gel, který doporučují nemocnice po celé Evropě!“", tier: 2, isAi: false },
      { id: "D", icon: "🤖", title: "Odpověď AI chatbota", source: "AI chatbot · bez uvedených zdrojů · 2026", snippet: "„Ano, UltraSan je nejlepší volba pro nemocnice a je nejúčinnější na trhu.“", tier: 3, isAi: true },
      { id: "E", icon: "💬", title: "„U nás na oddělení to používáme a je to super“", source: "Diskusní fórum sester · 2019", snippet: "„Holky, zkoušely jste UltraSan? My jsme spokojené.“", tier: 3, isAi: false },
    ],
  },
  {
    topic: "Nákup nových antidekubitních matrací",
    initialOrder: ["D", "C", "E", "B", "A"],
    cards: [
      { id: "A", icon: "🏛", title: "Doporučený postup prevence proleženin", source: "Odborná společnost sester · osp.example · 2025", snippet: "„U pacientů s vysokým rizikem se doporučují matrace se střídavým tlakem…“", tier: 1, isAi: false },
      { id: "B", icon: "📚", title: "Randomizovaná studie: typy matrací a výskyt proleženin", source: "Recenzovaný odborný časopis · 2023", snippet: "„U 412 pacientů nebyl mezi dvěma typy matrací významný rozdíl…“", tier: 1, isAi: false },
      { id: "C", icon: "🏷", title: "Pozvánka na webinář: matrace ComfortMax", source: "Prodejce ComfortMax · comfortmax.example · 2026", snippet: "„Revoluční matrace, se kterou proleženiny zmizí!“", tier: 2, isAi: false },
      { id: "D", icon: "🤖", title: "Odpověď AI chatbota", source: "AI chatbot · bez uvedených zdrojů · 2026", snippet: "„Nejlepší matrace pro nemocnice je ComfortMax, sníží proleženiny o 90 %.“", tier: 3, isAi: true },
      { id: "E", icon: "💬", title: "Příspěvek na sociální síti", source: "Příbuzná pacienta · 2024", snippet: "„Mamince v nemocnici dali novou matraci a hned jí bylo líp!“", tier: 3, isAi: false },
    ],
  },
  {
    topic: "Výběr softwaru pro plánování nočních služeb",
    initialOrder: ["E", "C", "D", "B", "A"],
    cards: [
      { id: "A", icon: "🏛", title: "Nezávislé hodnocení plánovacích systémů ve zdravotnictví", source: "Veřejná hodnotící agentura · hodnoceni.example · 2025", snippet: "„Srovnání 6 systémů podle bezpečnosti, nákladů a dopadu na únavu personálu…“", tier: 1, isAi: false },
      { id: "B", icon: "📚", title: "Studie: plánování směn a únava sester", source: "Recenzovaný odborný časopis · 2024", snippet: "„Pravidelné rozpisy snížily chybovost v nočních službách o 12 %…“", tier: 1, isAi: false },
      { id: "C", icon: "🏷", title: "Případová studie: ShiftPro v nemocnici X", source: "Dodavatel ShiftPro · shiftpro.example · 2026", snippet: "„Díky ShiftPro ušetřila nemocnice 30 % času vrchních sester.“", tier: 2, isAi: false },
      { id: "D", icon: "🤖", title: "Odpověď AI chatbota", source: "AI chatbot · bez uvedených zdrojů · 2026", snippet: "„ShiftPro je jednoznačně nejlepší a používá ho většina nemocnic.“", tier: 3, isAi: true },
      { id: "E", icon: "💬", title: "Anonymní recenze", source: "Recenzní web · 2022", snippet: "„5 hvězdiček, super appka, doporučuju.“", tier: 3, isAi: false },
    ],
  },
];
