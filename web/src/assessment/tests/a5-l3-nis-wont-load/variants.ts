import type { VariantData } from "./score";

export const CORRECT_CLOCK = "10:42  27. 11. 2026";

export const VARIANTS: VariantData[] = [
  {
    cause: "clock",
    wrongClock: "8:00  1. 1. 2020",
    intranetWorks: false,
    error: {
      icon: "",
      title: "Vaše připojení není zabezpečené",
      detail: "Certifikát serveru ještě není platný nebo už vypršel. Datum v počítači možná není správné.",
      code: "NET::ERR_CERT_DATE_INVALID",
    },
  },
  {
    cause: "airplane",
    wrongClock: CORRECT_CLOCK,
    intranetWorks: false,
    error: { icon: "", title: "Nejste připojeni k internetu", detail: "Zkontrolujte síťové připojení.", code: "ERR_INTERNET_DISCONNECTED" },
  },
  {
    cause: "guestWifi",
    wrongClock: CORRECT_CLOCK,
    intranetWorks: true,
    error: { icon: "", title: "Stránka je dostupná jen ze sítě nemocnice", detail: "Připojte se k zaměstnanecké síti a zkuste to znovu.", code: "403 – mimo síť FN" },
  },
];
