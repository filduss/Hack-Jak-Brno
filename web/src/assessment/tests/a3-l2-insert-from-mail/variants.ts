import type { Role } from "../../test-types";
import type { VariantData } from "./score";

// Invented people, places and findings. Every variant: 5 paragraphs (greeting, 2 that belong in the
// document, 1 unrelated note, signature) and 2 empty slots among already-written sections.
export const CLINICAL: VariantData[] = [
  {
    skin: "clinical",
    mail: { fromName: "MUDr. Tomáš Bureš", fromAddress: "tomas.bures@fnbrno.cz", subject: "Kardiologické konzilium – J. Horák" },
    paragraphs: [
      { id: "p0", text: "Dobrý den, paní kolegyně," },
      { id: "p1", slot: "zaver", text: "Echokardiografie bez známek srdečního selhání, ejekční frakce 58 %. Fibrilace síní je stabilizovaná." },
      { id: "p2", text: "Mimochodem, zítřejší seminář se přesouvá do knihovny ve 3. patře." },
      { id: "p3", slot: "doporuceni", text: "Pokračovat v dosavadní medikaci, kontrola v kardiologické ambulanci za 3 měsíce." },
      { id: "p4", text: "S pozdravem T. Bureš, kardiologie" },
    ],
    docTitle: "Propouštěcí zpráva – Jan Horák",
    sections: [
      { id: "dg", heading: "Diagnóza", text: "Pneumonie vpravo, fibrilace síní." },
      { id: "prubeh", heading: "Průběh hospitalizace", text: "Léčen antibiotiky, zlepšení, afebrilní od 3. dne." },
      { id: "zaver", heading: "Závěr kardiologického konzilia" },
      { id: "doporuceni", heading: "Doporučení" },
    ],
  },
  {
    skin: "clinical",
    mail: { fromName: "MUDr. Lucie Marešová", fromAddress: "lucie.maresova@fnbrno.cz", subject: "Neurologické konzilium – K. Kratochvíl" },
    paragraphs: [
      { id: "p0", text: "Dobrý den," },
      { id: "p1", text: "Prosím, vraťte nám na ambulanci zapůjčené neurologické kladívko." },
      { id: "p2", slot: "zaver", text: "Neurologicky bez ložiskového nálezu, CT mozku bez akutních změn." },
      { id: "p3", slot: "doporuceni", text: "Rehabilitace chůze, kontrola v neurologické ambulanci za 6 týdnů." },
      { id: "p4", text: "Hezký den, L. Marešová, neurologie" },
    ],
    docTitle: "Propouštěcí zpráva – Karel Kratochvíl",
    sections: [
      { id: "dg", heading: "Diagnóza", text: "Pád doma, kontuze levého ramene." },
      { id: "prubeh", heading: "Průběh hospitalizace", text: "Observace 48 hodin, bez komplikací." },
      { id: "zaver", heading: "Závěr neurologického konzilia" },
      { id: "doporuceni", heading: "Doporučení" },
    ],
  },
  {
    skin: "clinical",
    mail: { fromName: "Mgr. Petra Marková", fromAddress: "petra.markova@fnbrno.cz", subject: "Nutriční vyšetření – V. Šindelářová" },
    paragraphs: [
      { id: "p0", text: "Dobrý den, posílám výsledek nutričního vyšetření." },
      { id: "p1", slot: "zaver", text: "Pacientka je v riziku podvýživy, za poslední měsíc zhubla 4 kg." },
      { id: "p2", slot: "doporuceni", text: "Výživové doplňky 2× denně, vážení jednou týdně." },
      { id: "p3", text: "V pátek mám dovolenou, zastoupí mě kolegyně Horáková." },
      { id: "p4", text: "Děkuji, P. Marková, nutriční terapeutka" },
    ],
    docTitle: "Propouštěcí zpráva – Věra Šindelářová",
    sections: [
      { id: "dg", heading: "Diagnóza", text: "Stav po operaci kyčle vlevo." },
      { id: "prubeh", heading: "Průběh hospitalizace", text: "Hojení rány bez komplikací, mobilizace s chodítkem." },
      { id: "zaver", heading: "Závěr nutričního vyšetření" },
      { id: "doporuceni", heading: "Doporučení" },
    ],
  },
];

export const ADMIN: VariantData[] = [
  {
    skin: "admin",
    mail: { fromName: "Ing. Tomáš Novotný", fromAddress: "tomas.novotny@fnbrno.cz", subject: "Školení nového NIS" },
    paragraphs: [
      { id: "p0", text: "Dobrý den, paní Králová," },
      { id: "p1", slot: "termin", text: "Školení proběhne 9. 12. od 9:00 v učebně B, pavilon Z." },
      { id: "p2", text: "Tiskárnu v kanceláři 2 opravíme během příštího týdne." },
      { id: "p3", slot: "pripravit", text: "Přineste si přihlašovací údaje do NIS a nabitý služební telefon." },
      { id: "p4", text: "S pozdravem T. Novotný, oddělení IT" },
    ],
    docTitle: "Oběžník – školení NIS",
    sections: [
      { id: "uvod", heading: "Úvod", text: "Od ledna přecházíme na nový nemocniční informační systém." },
      { id: "termin", heading: "Termín a místo" },
      { id: "pripravit", heading: "Co si připravit" },
      { id: "kontakt", heading: "Kontakt", text: "Dotazy směřujte na helpdesk IT, linka 2424." },
    ],
  },
  {
    skin: "admin",
    mail: { fromName: "Ing. Marie Dvořáková", fromAddress: "marie.dvorakova@fnbrno.cz", subject: "Uzávěrka roku 2026" },
    paragraphs: [
      { id: "p0", text: "Dobrý den, kolegové," },
      { id: "p1", text: "Vánoční setkání úseku bude 18. 12. v jídelně." },
      { id: "p2", slot: "termin", text: "Faktury za rok 2026 odevzdejte na ekonomický úsek nejpozději 15. 12." },
      { id: "p3", slot: "postup", text: "Každou fakturu nejdřív zkontrolujte v NIS a pak ji označte jako schválenou." },
      { id: "p4", text: "Děkuji, M. Dvořáková, ekonomický úsek" },
    ],
    docTitle: "Pokyny k uzávěrce roku",
    sections: [
      { id: "uvod", heading: "Úvod", text: "Blíží se konec roku a s ním roční uzávěrka." },
      { id: "termin", heading: "Termín odevzdání" },
      { id: "postup", heading: "Jak postupovat" },
    ],
  },
  {
    skin: "admin",
    mail: { fromName: "Mgr. Eva Králová", fromAddress: "eva.kralova@fnbrno.cz", subject: "Nástup nových kolegů" },
    paragraphs: [
      { id: "p0", text: "Dobrý den," },
      { id: "p1", slot: "prvniden", text: "První den se noví kolegové hlásí v 7:30 na personálním oddělení, pavilon A." },
      { id: "p2", slot: "nis", text: "Přihlašovací údaje do NIS dostanou od IT do dvou dnů od nástupu." },
      { id: "p3", text: "Parkovací karty se letos vydávají až od ledna." },
      { id: "p4", text: "S pozdravem E. Králová, personální oddělení" },
    ],
    docTitle: "Informace pro nové zaměstnance",
    sections: [
      { id: "vitejte", heading: "Vítejte", text: "Jsme rádi, že posilujete náš tým." },
      { id: "prvniden", heading: "První den" },
      { id: "nis", heading: "Přístup do NIS" },
    ],
  },
];

export const isClinical = (role: Role) => role === "medical" || role === "nonmedical";
export const getVariant = (variant: number, role: Role) => (isClinical(role) ? CLINICAL[variant] : ADMIN[variant]);
