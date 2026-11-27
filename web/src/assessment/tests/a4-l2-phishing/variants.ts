import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    type: "phishing",
    fromName: "IT oddělení FN Brno",
    fromAddress: "podpora@fnbrno-helpdesk.example",
    subject: "NUTNÉ: Aktivace účtu v novém NIS do 2 hodin",
    date: "dnes 9:12",
    paragraphs: [
      "Vážený uživateli,",
      "kvůli přechodu na nový NIS musíte do 2 hodin aktivovat svůj účet, jinak bude zablokován.",
      "Pro aktivaci potvrďte své současné heslo na této stránce:",
    ],
    link: { text: "https://nis.fnbrno.cz/aktivace", realUrl: "http://fnbrno-nis-aktivace.example/login", linkAfter: 2 },
    signature: "IT podpora",
  },
  {
    type: "phishing",
    fromName: "Mzdová účtárna",
    fromAddress: "mzdy@fnbrno-mzdy.example",
    subject: "Výplatní páska – nový formát po přechodu na NIS",
    date: "dnes 8:47",
    paragraphs: [
      "Dobrý den,",
      "z důvodu přechodu na nový NIS vám zasíláme výplatní pásku v novém formátu.",
      "Otevřete prosím přiložený soubor a zkontrolujte údaje do dnešního dne.",
    ],
    attachment: { id: "a1", name: "Vyplatni_paska_NIS.zip" },
    signature: "Mzdová účtárna",
  },
  {
    type: "phishing",
    fromName: "MUDr. Petr Malý",
    fromAddress: "petr.maly.fnbrno@email.example",
    subject: "Sdílený dokument: Rozpis služeb – leden",
    date: "včera 21:03",
    paragraphs: ["Sdílel jsem s vámi dokument ‚Rozpis služeb – leden‘.", "Pro zobrazení se přihlaste svým nemocničním účtem:"],
    link: { text: "Otevřít dokument", realUrl: "http://fnbrno-dokumenty.example/prihlaseni", linkAfter: 1 },
    signature: "Odesláno z mobilu",
  },
  {
    type: "legit",
    fromName: "Projekt NIS",
    fromAddress: "projekt-nis@fnbrno.cz",
    subject: "Pozvánka na školení NIS – oddělení INT-A, 4. 12.",
    date: "dnes 7:30",
    paragraphs: [
      "Dobrý den, milí kolegové z INT-A,",
      "školení na nový NIS pro vaše oddělení proběhne 4. 12. od 13:00 v učebně 2.",
      "Přihlásit se můžete na intranetu:",
    ],
    link: { text: "https://intranet.fnbrno.cz/skoleni-nis", realUrl: "https://intranet.fnbrno.cz/skoleni-nis", linkAfter: 2 },
    signature: "Mgr. Eva Králová, projektová manažerka NIS",
  },
];

/** Harmless other messages in the list (clicking them does nothing). */
export const OTHER_MAILS = [
  { id: "o1", fromName: "Bc. Jana Svobodová", fromAddress: "jana.svobodova@fnbrno.cz", subject: "Výměna služby 12. 12.", date: "včera" },
  { id: "o2", fromName: "Mgr. Eva Králová", fromAddress: "eva.kralova@fnbrno.cz", subject: "Zápis z porady 24. 11.", date: "pondělí" },
  { id: "o3", fromName: "Marie Dvořáková", fromAddress: "marie.dvorakova@fnbrno.cz", subject: "Rozpis na prosinec", date: "pondělí" },
];
