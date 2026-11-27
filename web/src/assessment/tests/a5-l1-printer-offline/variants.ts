import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    defaultId: "p1",
    printers: [
      { id: "p1", name: "INT-A Sesterna", kind: "offline" },
      { id: "p2", name: "INT-A Ambulance", kind: "online" },
      { id: "p3", name: "Uložit jako PDF", kind: "pdf" },
      { id: "p4", name: "Fax – INT-A", kind: "fax" },
    ],
  },
  {
    defaultId: "p1",
    printers: [
      { id: "p1", name: "CHIR Pracovna lékařů", kind: "offline" },
      { id: "p3", name: "Uložit jako PDF", kind: "pdf" },
      { id: "p4", name: "Fax – CHIR", kind: "fax" },
      { id: "p2", name: "CHIR Sesterna 2", kind: "online" },
    ],
  },
  {
    defaultId: "p1",
    printers: [
      { id: "p1", name: "ADM Kancelář 1", kind: "offline" },
      { id: "p4", name: "Fax – ekonomický úsek", kind: "fax" },
      { id: "p2", name: "ADM Chodba – multifunkce", kind: "online" },
      { id: "p3", name: "Uložit jako PDF", kind: "pdf" },
    ],
  },
];

export const SUFFIX = { offline: " – offline", online: " – připravena", pdf: " – uloží soubor", fax: " – fax" } as const;
