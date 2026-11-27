// „Co znamená co“: explanation of every control on the nursing chart. Order = badge numbers.
// `req` cites the tender requirement or scenario the control comes from, so trainers can trace it.

export interface GuideItem {
  id: string;
  title: string;
  text: string;
  req: string;
}

export const GUIDE: GuideItem[] = [
  {
    id: "patient",
    title: "Pruh s pacientem",
    text: "Je vidět stále. Než cokoli zapíšete, zkontrolujte jméno, ID a lůžko – zapisujete opravdu správnému pacientovi?",
    req: "P.44",
  },
  {
    id: "alerts",
    title: "Výstrahy: ALERGIE, CAVE, riziko pádu",
    text: "Důležitá upozornění o pacientovi. Platí i bez barvy – vždy si přečtěte text štítku.",
    req: "P.44, scénář 2.2",
  },
  {
    id: "bio",
    title: "Výška, hmotnost a BMI",
    text: "Klepnutím zapíšete novou hmotnost. BMI se spočítá samo. U hmotnosti uvedete, jestli byl pacient zvážen, nebo jde o odhad.",
    req: "P.568, P.597",
  },
  {
    id: "news",
    title: "Skóre NEWS2",
    text: "Skóre včasného varování z posledního měření. Systém ho počítá sám z tlaku, pulsu, dechu, saturace, teploty a vědomí. Od 5 bodů (nebo když jeden údaj dostane 3 body) systém vyzve k informování lékaře.",
    req: "P.173–P.177, scénář 15.3",
  },
  {
    id: "bell",
    title: "Upozornění",
    text: "Číslo říká, kolik věcí čeká na vyřízení: chybějící měření, lék k podání, neinformovaný lékař. Klepnutím otevřete seznam a z něj rovnou přejdete k úkolu.",
    req: "P.34, P.46",
  },
  {
    id: "user",
    title: "Přihlášený uživatel",
    text: "Každý záznam se uloží pod tímto jménem s datem a časem. Proto se u cizího přihlášení nezapisuje.",
    req: "P.551, P.559",
  },
  {
    id: "new",
    title: "Nové měření (klávesa F2)",
    text: "Otevře formulář pro tlak, puls, dech, saturaci, teplotu, vědomí a bolest. Formulář se otevře vpravo, teplotka zůstane vidět.",
    req: "P.560, scénář 9.6",
  },
  {
    id: "monitor",
    title: "Načíst z monitoru",
    text: "Ve formuláři měření: přenese hodnoty z monitoru u lůžka. Než záznam uložíte, hodnoty zkontrolujte – přístroj se může splést (např. posunutá manžeta).",
    req: "P.424, P.506",
  },
  {
    id: "copy",
    title: "Převzít poslední",
    text: "Ve formuláři měření: předvyplní hodnoty z posledního měření. Šetří čas, ale vše, co se změnilo, musíte přepsat.",
    req: "P.523",
  },
  {
    id: "balance",
    title: "Bilance tekutin (klávesa F3)",
    text: "Zápis příjmu (pití, infuze) a výdeje (moč, zvracení, drény). Součty se počítají samy. Na konci dne bilanci uzavřete.",
    req: "P.427, P.516, scénář 9.2",
  },
  {
    id: "print",
    title: "Tisk",
    text: "Ukáže náhled, jak bude teplotka vypadat na papíře. Tisknout je potřeba jen výjimečně – záznam je platný v systému.",
    req: "P.118, P.577",
  },
  {
    id: "days",
    title: "Kolik dní zobrazit",
    text: "Přepíná, kolik dní teplotka ukazuje najednou. Starší dny najdete posunutím doleva.",
    req: "P.423",
  },
  {
    id: "graph-toggle",
    title: "Graf zapnout / vypnout",
    text: "Skryje graf, když potřebujete víc místa pro tabulku s čísly.",
    req: "P.423",
  },
  {
    id: "graph",
    title: "Graf teplotky",
    text: "Puls = červená čára s kroužky ●. Teplota = modrá čára s křížky ×. Krevní tlak = černá svislá úsečka od dolního k hornímu tlaku. Svislá přerušovaná čára je „nyní“.",
    req: "P.423, P.49",
  },
  {
    id: "time",
    title: "Časová osa",
    text: "Každý sloupec jsou 4 hodiny. Měření je naordinované v 02, 06, 10, 14, 18 a 22 hodin. Sloupec s ▼ je právě teď.",
    req: "P.423",
  },
  {
    id: "cell-done",
    title: "Zapsané měření",
    text: "Klepnutím uvidíte, kdo a kdy hodnotu zapsal, a můžete ji opravit. ↑ znamená nad normou, ↓ pod normou. ✎ znamená, že hodnota byla opravena.",
    req: "P.551, scénář 9.6",
  },
  {
    id: "cell-missing",
    title: "Chybí měření",
    text: "Přerušovaný rámeček se slovem „chybí“: měření bylo naordinované, ale nikdo ho nezapsal. Klepnutím ho doplníte – čas se předvyplní.",
    req: "P.579, scénář 9.34",
  },
  {
    id: "cell-due",
    title: "Změřit nyní",
    text: "Měření, které je na řadě právě teď. Klepnutím otevřete formulář.",
    req: "P.544, scénář 9.34",
  },
  {
    id: "cell-planned",
    title: "Naplánováno",
    text: "Šedé „plán“: měření teprve přijde. Systém na něj včas upozorní.",
    req: "scénář 9.34",
  },
  {
    id: "meds",
    title: "Řádky s léky",
    text: "✓ podáno, ⏰ k podání, ✗ nepodáno. Klepnutím na lék ho podáte: nejdřív ověříte pacienta podle náramku, potom potvrdíte podání nebo zapíšete důvod, proč nebyl podán.",
    req: "P.423, scénáře 11.8, 11.9",
  },
  {
    id: "fluids",
    title: "Řádky příjem a výdej",
    text: "Součty tekutin za každé 4 hodiny v mililitrech. Infuze se do příjmu započítají samy, když je podáte.",
    req: "P.428, P.511",
  },
  {
    id: "shift",
    title: "Úkoly směny",
    text: "Co je dnes ještě potřeba udělat. Úkol zůstává v seznamu, dokud ho nesplníte.",
    req: "P.544, P.579",
  },
  {
    id: "balance-today",
    title: "Bilance dnes",
    text: "Kolik tekutin pacient dnes přijal a vydal. Plus znamená, že víc přijal, než vydal.",
    req: "P.427, P.515",
  },
  {
    id: "autosave",
    title: "Automatické ukládání",
    text: "Systém ukládá průběžně. Když spadne počítač nebo vypadne proud, rozepsaný záznam se neztratí.",
    req: "P.60, scénář 1.27",
  },
  {
    id: "keys",
    title: "Klávesové zkratky",
    text: "F2 nové měření, F3 bilance, Esc zavře okno. Zkratky jsou stejné v celém systému.",
    req: "P.56, scénář 1.30",
  },
];

export const guideIndex = (id: string) => GUIDE.findIndex((g) => g.id === id);
