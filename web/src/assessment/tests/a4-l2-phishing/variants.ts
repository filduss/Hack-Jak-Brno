import type { VariantData } from "./score";

// 0–1: scams (sender and link outside the hospital). 2–3: legitimate (everything on fnbrno.cz).
export const VARIANTS: VariantData[] = [
  {
    kind: "scam",
    fromName: "IT oddělení FN Brno",
    fromAddress: "podpora@nys.example",
    subject: "Ověření účtu v NIS",
    date: "dnes 9:12",
    paragraphs: ["Dobrý den,", "před přechodem na nový NIS si prosím ověřte svůj účet zde:"],
    link: { url: "http://nys.example/nis", after: 1 },
    signature: "IT podpora",
  },
  {
    kind: "scam",
    fromName: "Projekt NIS",
    fromAddress: "projekt.nis@skoleni-nis.example",
    subject: "Přihláška na školení NIS",
    date: "dnes 7:30",
    paragraphs: ["Dobrý den,", "na školení nového NIS se můžete přihlásit zde:"],
    link: { url: "http://skoleni-nis.example", after: 1 },
    signature: "Projekt NIS",
  },
  {
    kind: "legit",
    fromName: "Projekt NIS",
    fromAddress: "projekt-nis@fnbrno.cz",
    subject: "Pozvánka na školení NIS 4. 12.",
    date: "dnes 7:30",
    paragraphs: ["Dobrý den,", "školení nového NIS proběhne 4. 12. od 13:00 v učebně 2. Přihlásit se můžete zde:"],
    link: { url: "https://intranet.fnbrno.cz/skoleni-nis", after: 1 },
    signature: "Mgr. Eva Králová, projekt NIS",
  },
  {
    kind: "legit",
    fromName: "Personální oddělení",
    fromAddress: "personalni@fnbrno.cz",
    subject: "Plán dovolených na rok 2027",
    date: "včera 14:05",
    paragraphs: ["Dobrý den,", "plán dovolených na příští rok můžete vyplnit do 15. 12. zde:"],
    link: { url: "https://intranet.fnbrno.cz/dovolene", after: 1 },
    signature: "Personální oddělení",
  },
];
