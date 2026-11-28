import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    need: "zoom",
    note: "Na tohle písmo už nevidím, je moc malé. M.",
    help: "Zvětšete písmo: menu Zobrazit → Lupa 150 %, nebo Nastavení → Velikost textu, nebo stiskněte Ctrl a +.",
    helpMobile: "Klepněte na + u Velikost textu (alespoň na 125 %). Nakonec klepněte na Hotovo.",
  },
  {
    need: "glare",
    note: "V noci mě ta bílá obrazovka strašně oslňuje. J.",
    help: "Klikněte na Nastavení a zapněte Tmavý režim nebo Noční světlo.",
    helpMobile: "Zapněte Tmavý režim nebo Noční světlo. Nakonec klepněte na Hotovo.",
  },
  {
    need: "dictation",
    note: "Po operaci ruky píšu jen pomalu jednou rukou. H.",
    help: "Klikněte na Nastavení a zapněte Diktování.",
    helpMobile: "Zapněte Diktování v části Psaní. Nakonec klepněte na Hotovo.",
  },
];
