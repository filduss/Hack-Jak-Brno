import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    help: "Psaní jednou rukou → diktování nebo šablony. Druhý jazyk → překlad s kontrolou odborných termínů. Slabý zrak → čtečka obrazovky nebo lupa.",
    tools: [
      { id: "dictation", icon: "🎤", label: "Diktování (převod řeči na text)" },
      { id: "templates", icon: "🧩", label: "Textové šablony a zkratky" },
      { id: "aiChecked", icon: "🌐", label: "AI překlad s kontrolou odborných termínů" },
      { id: "aiUnchecked", icon: "⚡", label: "Automatický AI překlad všeho, bez kontroly" },
      { id: "reader", icon: "🔊", label: "Čtečka obrazovky (předčítání)" },
      { id: "magnifier", icon: "🔍", label: "Lupa / zvětšení obrazovky" },
      { id: "dark", icon: "🌙", label: "Tmavý režim" },
    ],
    profiles: [
      { id: "p1", initials: "SH", name: "Sestra Hana", need: "Po úrazu pravé ruky píšu levou, pomalu.", correct: ["dictation", "templates"], wrong: [] },
      { id: "p2", initials: "MA", name: "MUDr. Ahmed", need: "Čeština je můj druhý jazyk, dlouhé texty v NIS čtu pomalu.", correct: ["aiChecked", "reader"], wrong: ["aiUnchecked"] },
      { id: "p3", initials: "PJ", name: "Pan Josef (archiv)", need: "Mám slabý zrak, ani zvětšené písmo nestačí.", correct: ["reader", "magnifier"], wrong: [] },
    ],
  },
  {
    help: "Sluch → automatické titulky. Dyslexie → předčítání nebo písmo pro dyslektiky. Třes rukou → větší cíle kliknutí nebo klávesové zkratky.",
    tools: [
      { id: "captions", icon: "💬", label: "Automatické titulky (AI)" },
      { id: "readAloud", icon: "🔊", label: "Předčítání textu" },
      { id: "dysFont", icon: "🔤", label: "Písmo pro dyslektiky a větší řádkování" },
      { id: "bigTargets", icon: "🎯", label: "Větší cíle kliknutí a pomalejší dvojklik" },
      { id: "shortcuts", icon: "⌨", label: "Klávesové zkratky" },
      { id: "louder", icon: "📢", label: "Hlasitější reproduktory" },
      { id: "dark", icon: "🌙", label: "Tmavý režim" },
    ],
    profiles: [
      { id: "p1", initials: "SL", name: "Sestra Lenka", need: "Špatně slyším, školicí videa k NIS nemají titulky.", correct: ["captions"], wrong: ["readAloud"] },
      { id: "p2", initials: "PO", name: "Pan Ondřej (sklad)", need: "Mám dyslexii, dlouhé texty mi trvají.", correct: ["readAloud", "dysFont"], wrong: [] },
      { id: "p3", initials: "MK", name: "MUDr. Kovář", need: "Mám třes rukou, trefit malá tlačítka je těžké.", correct: ["bigTargets", "shortcuts"], wrong: [] },
    ],
  },
  {
    help: "Barvoslepost → symboly místo barev nebo barevné filtry. Migréna z jasu → noční světlo nebo tmavý režim. Zahlcení oznámeními → režim Nerušit se souhrnem.",
    tools: [
      { id: "symbols", icon: "✔", label: "Symboly místo barev u příznaků" },
      { id: "cvdFilter", icon: "🎨", label: "Barevné filtry pro barvoslepost" },
      { id: "night", icon: "🌅", label: "Noční světlo a nižší jas" },
      { id: "dark", icon: "🌙", label: "Tmavý režim" },
      { id: "contrast", icon: "◐", label: "Vysoký kontrast" },
      { id: "dnd", icon: "🔕", label: "Režim Nerušit a souhrn oznámení" },
      { id: "allAlerts", icon: "🔔", label: "Všechna oznámení se zvukem" },
    ],
    profiles: [
      { id: "p1", initials: "SP", name: "Sestra Petra", need: "Nerozeznám červenou a zelenou, a NIS tak značí výsledky.", correct: ["symbols", "cvdFilter"], wrong: [] },
      { id: "p2", initials: "PM", name: "Pan Milan (ekonom)", need: "Z jasné obrazovky mě bolí hlava, mám migrény.", correct: ["night", "dark"], wrong: ["contrast"] },
      { id: "p3", initials: "NK", name: "Nová kolegyně Klára", need: "Je toho na mě moc, pořád mi něco pípá a bliká.", correct: ["dnd"], wrong: ["allAlerts"] },
    ],
  },
];
