import type { VariantData } from "./score";

// Everyday IT problems, invented people, PCs and accounts. Each variant: 4 facts IT needs, 2 noise,
// 2 that must never go into a ticket (a password, other people's personal data).
export const VARIANTS: VariantData[] = [
  {
    colleague: "Jana Svobodová",
    subject: "Na počítači v sesterně nejde otevřít nemocniční systém",
    urgency: "normal",
    urgencyWhy: "Na vedlejším počítači systém funguje, dá se tedy pracovat jinde.",
    facts: [
      { id: "f1", kind: "needed", text: "Hláška na obrazovce: „Certifikát serveru vypršel (kód 401)“", why: "Přesné znění hlášky IT napoví, co se děje." },
      { id: "f2", kind: "needed", text: "Číslo počítače ze štítku: PC-INTA-07", why: "Podle čísla IT najde správný počítač." },
      { id: "f3", kind: "needed", text: "Restart počítače nepomohl", why: "IT nemusí zkoušet to, co už jste zkusili." },
      { id: "f4", kind: "needed", text: "Na vedlejším počítači systém funguje", why: "Z toho IT pozná, že problém je jen na jednom počítači." },
      { id: "f5", kind: "noise", text: "Jana z toho má špatnou náladu", why: "Pocity IT k vyřešení nepomohou." },
      { id: "f6", kind: "noise", text: "Počítač je starý a pomalý", why: "S tímto problémem to nesouvisí." },
      { id: "f7", kind: "secret", text: "Janino heslo: Jaro2026!", why: "Heslo se nikomu neposílá, ani IT. IT ho nikdy nepotřebuje." },
      { id: "f8", kind: "secret", text: "Jména pacientů, kterým Jana chtěla zapsat léky", why: "Údaje o pacientech do požadavku na IT nepatří." },
    ],
  },
  {
    colleague: "Eva Králová",
    subject: "Tiskárna v kanceláři 2 tiskne prázdné stránky",
    urgency: "normal",
    urgencyWhy: "Tiskárna na chodbě funguje, dá se tedy tisknout jinde.",
    facts: [
      { id: "f1", kind: "needed", text: "Číslo tiskárny ze štítku: TIS-ADM-12", why: "Podle čísla IT najde správnou tiskárnu." },
      { id: "f2", kind: "needed", text: "Tiskárna vysune papír, ale stránky jsou prázdné", why: "Přesný popis toho, co se děje, šetří IT čas." },
      { id: "f3", kind: "needed", text: "Výměna toneru nepomohla", why: "IT nemusí zkoušet to, co už jste zkusili." },
      { id: "f4", kind: "needed", text: "Ze stejného počítače tiskárna na chodbě tiskne normálně", why: "Z toho IT pozná, že problém je v tiskárně, ne v počítači." },
      { id: "f5", kind: "noise", text: "Eva dnes slaví narozeniny", why: "S problémem to nesouvisí." },
      { id: "f6", kind: "noise", text: "Tiskárna je ošklivá a hlučná", why: "S tímto problémem to nesouvisí." },
      { id: "f7", kind: "secret", text: "Evino heslo do počítače: Kocka123", why: "Heslo se nikomu neposílá, ani IT. IT ho nikdy nepotřebuje." },
      { id: "f8", kind: "secret", text: "Výplatní pásky kolegů, které Eva tiskla", why: "Osobní údaje kolegů do požadavku na IT nepatří." },
    ],
  },
  {
    colleague: "Petr Malý",
    subject: "Zablokovaný účet, nejde se přihlásit k počítači",
    urgency: "high",
    urgencyWhy: "K žádnému počítači se nejde přihlásit a začíná služba, nedá se tedy pracovat vůbec.",
    facts: [
      { id: "f1", kind: "needed", text: "Hláška: „Účet je zablokován po opakovaném zadání hesla“", why: "Přesné znění hlášky IT napoví, co se děje." },
      { id: "f2", kind: "needed", text: "Přihlašovací jméno: maly.p", why: "Podle jména IT najde správný účet. Jméno není tajné, heslo ano." },
      { id: "f3", kind: "needed", text: "Problém trvá od 7:30 dnes ráno", why: "Čas pomůže IT dohledat záznam o zablokování." },
      { id: "f4", kind: "needed", text: "Obnova hesla přes intranet nefunguje, vyžaduje přihlášení", why: "IT nemusí zkoušet to, co už jste zkusili." },
      { id: "f5", kind: "noise", text: "Petr je z toho nervózní", why: "Pocity IT k vyřešení nepomohou." },
      { id: "f6", kind: "noise", text: "Petr má nový telefon", why: "S problémem to nesouvisí." },
      { id: "f7", kind: "secret", text: "Petrovo poslední heslo: Brno2026", why: "Heslo se nikomu neposílá, ani IT. IT ho nikdy nepotřebuje." },
      { id: "f8", kind: "secret", text: "Petrovo rodné číslo", why: "Rodné číslo do požadavku na IT nepatří. IT ověří totožnost jinak." },
    ],
  },
];

/** Fact order shown on screen: mixed, the same for both layouts. */
export const ORDER: string[][] = [
  ["f5", "f1", "f7", "f3", "f6", "f2", "f8", "f4"],
  ["f6", "f2", "f8", "f1", "f5", "f4", "f7", "f3"],
  ["f7", "f3", "f5", "f1", "f8", "f2", "f6", "f4"],
];
