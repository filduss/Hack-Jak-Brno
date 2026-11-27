import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    caller: "Ing. Tomáš Novotný – IT",
    voiceLike: "váš vedoucí IT",
    transcript: "Dobrý den, tady Novotný z IT. Kvůli migraci na nový NIS vám teď přijde žádost o přihlášení, potvrďte ji prosím, ať vám nezablokujeme účet.",
    location: "Bukurešť, Rumunsko",
    optionOrder: ["approve", "deny", "verify", "shareCode", "report", "ignore", "changePwd"],
  },
  {
    caller: "Podpora dodavatele NIS",
    voiceLike: "technik, který u vás instaloval NIS",
    transcript: "Dobrý den, kontrolujeme vypršení hesel před spuštěním NIS. Přišel vám kód? Přečtěte mi ho prosím, ověříme vás.",
    location: "Lagos, Nigérie",
    optionOrder: ["deny", "shareCode", "report", "approve", "changePwd", "ignore", "verify"],
  },
  {
    caller: "IT bezpečnost FN",
    voiceLike: "kolega z IT bezpečnosti",
    transcript: "Dobrý den, na vašem účtu vidíme podezřelou aktivitu. Pro ověření vaší totožnosti teď schvalte přihlášení, které vám přijde.",
    location: "Praha, Česko",
    optionOrder: ["report", "approve", "changePwd", "deny", "verify", "shareCode", "ignore"],
  },
];
