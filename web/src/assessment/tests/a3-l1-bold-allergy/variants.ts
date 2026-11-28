import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    docTitle: "Propouštěcí zpráva – koncept.docx",
    lines: [
      "Pacient: Jan Horák, nar. 1948",
      "Diagnóza: komunitní pneumonie, zhojena.",
      "Alergie: PENICILIN – při podání vyrážka.",
      "Doporučení: antibiotika mimo penicilinovou řadu, kontrola u praktického lékaře do 7 dnů.",
    ],
    targetTokenId: "2-1",
    targetWord: "PENICILIN",
    instruction: "Zvýrazněte tučně slovo PENICILIN a zprávu uložte.",
    help: "Dvakrát klikněte na slovo PENICILIN, pak klikněte na tlačítko B a nakonec na Uložit.",
    helpMobile: "Klepněte na slovo PENICILIN, pak na tlačítko B a nakonec Uložit.",
  },
  {
    docTitle: "Ošetřovatelský záznam.docx",
    lines: [
      "Pacientka: Věra Šindelářová, nar. 1952",
      "Alergie: LATEX – kontaktní ekzém.",
      "Při převazu používat nitrilové, ne latexové rukavice.",
      "Další převaz zítra ráno.",
    ],
    targetTokenId: "1-1",
    targetWord: "LATEX",
    instruction: "Zvýrazněte tučně slovo LATEX a záznam uložte.",
    help: "Dvakrát klikněte na slovo LATEX, pak klikněte na tlačítko B a nakonec na Uložit.",
    helpMobile: "Klepněte na slovo LATEX, pak na tlačítko B a nakonec Uložit.",
  },
  {
    docTitle: "Příjmová zpráva.docx",
    lines: [
      "Pacient: Miroslav Beneš, nar. 1939",
      "Před CT vyšetřením zjištěna alergie na kontrastní látky.",
      "Alergie: JÓD – otok rtů.",
      "K dezinfekci nepoužívat jódové přípravky.",
    ],
    targetTokenId: "2-1",
    targetWord: "JÓD",
    instruction: "Zvýrazněte tučně slovo JÓD a zprávu uložte.",
    help: "Dvakrát klikněte na slovo JÓD, pak klikněte na tlačítko B a nakonec na Uložit.",
    helpMobile: "Klepněte na slovo JÓD, pak na tlačítko B a nakonec Uložit.",
  },
];
