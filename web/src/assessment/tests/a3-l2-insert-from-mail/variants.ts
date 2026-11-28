import type { Role } from "../../test-types";
import type { VariantData } from "./score";

// Everyday notices anyone in the hospital understands (hand-test finding 2026-11-28: clinical consult
// terms confused non-clinical staff). The two empty parts of the document are named so plainly that
// it is obvious which e-mail paragraph belongs where; the skill measured is the copy-and-paste itself.
// Every variant: 5 paragraphs (greeting, 2 that belong in the document, 1 unrelated note, signature).
export const VARIANTS: VariantData[] = [
  {
    mail: { fromName: "Marie Dvořáková", fromAddress: "marie.dvorakova@fnbrno.cz", subject: "Vánoční setkání týmu" },
    paragraphs: [
      { id: "p0", text: "Ahoj všichni," },
      { id: "p1", slot: "kdy", text: "Vánoční setkání bude ve čtvrtek 18. 12. od 15:00 v jídelně v pavilonu A." },
      { id: "p2", text: "Mimochodem, v kuchyňce se porouchala myčka, technik přijde v pondělí." },
      { id: "p3", slot: "sebou", text: "Kdo může, přineste prosím něco malého k ochutnání." },
      { id: "p4", text: "Díky, Marie" },
    ],
    docTitle: "Pozvánka na vánoční setkání",
    sections: [
      { id: "uvod", heading: "Zveme vás", text: "Srdečně zveme celý tým na společné zakončení roku." },
      { id: "kdy", heading: "Kdy a kde" },
      { id: "sebou", heading: "Co s sebou" },
      { id: "prihlasky", heading: "Přihlášky", text: "Zapište se prosím do tabulky na nástěnce do 12. 12." },
    ],
  },
  {
    mail: { fromName: "Tomáš Novotný", fromAddress: "tomas.novotny@fnbrno.cz", subject: "Školení nového programu" },
    paragraphs: [
      { id: "p0", text: "Dobrý den," },
      { id: "p1", slot: "prinest", text: "Na školení si prosím přineste své přihlašovací jméno a heslo do počítače." },
      { id: "p2", slot: "kdy", text: "Školení bude v úterý 9. 12. od 9:00 v učebně B ve 2. patře." },
      { id: "p3", text: "Tiskárnu v kanceláři 2 opravíme během příštího týdne." },
      { id: "p4", text: "S pozdravem Tomáš Novotný, oddělení IT" },
    ],
    docTitle: "Oznámení o školení",
    sections: [
      { id: "co", heading: "O čem školení je", text: "Naučíte se pracovat s novým programem na objednávky." },
      { id: "kdy", heading: "Kdy a kde" },
      { id: "prinest", heading: "Co si přinést" },
    ],
  },
  {
    mail: { fromName: "Správa areálu", fromAddress: "sprava.arealu@fnbrno.cz", subject: "Oprava parkoviště" },
    paragraphs: [
      { id: "p0", text: "Dobrý den," },
      { id: "p1", text: "Připomínáme, že od pátku se v jídelně mění nabídka obědů." },
      { id: "p2", slot: "kdy", text: "Hlavní parkoviště bude zavřené od 5. 1. do 30. 1. kvůli opravě." },
      { id: "p3", slot: "kde", text: "Po tu dobu parkujte na parkovišti P2 u vrátnice B." },
      { id: "p4", text: "Děkujeme za pochopení, Správa areálu" },
    ],
    docTitle: "Informace pro zaměstnance: parkování",
    sections: [
      { id: "uvod", heading: "Co se mění", text: "Upozorňujeme na dočasnou změnu parkování." },
      { id: "kdy", heading: "Od kdy do kdy" },
      { id: "kde", heading: "Kde parkovat" },
      { id: "dotazy", heading: "Dotazy", text: "Volejte na vrátnici, linka 1234." },
    ],
  },
];

/** Same tasks for every position group (role kept in the signature for callers). */
export const getVariant = (variant: number, _role?: Role) => VARIANTS[variant];
