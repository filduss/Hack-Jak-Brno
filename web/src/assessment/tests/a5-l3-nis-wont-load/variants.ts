import type { VariantData } from "./score";

export const CORRECT_CLOCK = "10:42  27. 11. 2026";

export const VARIANTS: VariantData[] = [
  {
    cause: "clock",
    wrongClock: "8:00  1. 1. 2020",
    intranetWorks: false,
    error: {
      icon: "🔒",
      title: "Vaše připojení není zabezpečené",
      detail: "Certifikát serveru ještě není platný nebo už vypršel. Datum v počítači možná není správné.",
      code: "NET::ERR_CERT_DATE_INVALID",
    },
    help: "Podívejte se na datum vpravo dole – neodpovídá dnešku. Klikněte na hodiny a zapněte ‚Nastavit čas automaticky‘.",
    helpMobile: "Podívejte se na čas nahoře – neodpovídá dnešku. Klepněte na stavový řádek, otevřete Datum a čas a zapněte ‚Nastavit čas automaticky‘.",
  },
  {
    cause: "airplane",
    wrongClock: CORRECT_CLOCK,
    intranetWorks: false,
    error: { icon: "📡", title: "Nejste připojeni k internetu", detail: "Zkontrolujte síťové připojení.", code: "ERR_INTERNET_DISCONNECTED" },
    help: "Je zapnutý režim Letadlo. Klikněte na ikonu sítě vpravo dole a vypněte ho.",
    helpMobile: "Je zapnutý režim Letadlo. Klepněte nahoře na stavový řádek a vypněte ho.",
  },
  {
    cause: "guestWifi",
    wrongClock: CORRECT_CLOCK,
    intranetWorks: true,
    error: { icon: "⛔", title: "Stránka je dostupná jen ze sítě nemocnice", detail: "Připojte se k zaměstnanecké síti a zkuste to znovu.", code: "403 – mimo síť FN" },
    help: "Jste připojeni k síti pro hosty. Klikněte na ikonu sítě vpravo dole a připojte se k síti FN-ZAMESTNANCI.",
    helpMobile: "Jste připojeni k síti pro hosty. Klepněte nahoře na stavový řádek, otevřete Wi-Fi a připojte se k síti FN-ZAMESTNANCI.",
  },
];
