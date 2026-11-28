import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { isClinical } from "./variants";

export const definition: TestDefinition = {
  id: "A3-L2-structured-handover",
  area: 3,
  level: 2,
  competences: [{ id: "3.2", refs: ["CS3.2.06", "LO3.2.12"] }, { id: "2.1" }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Fill a structured template (SBAR / meeting minutes) from notes",
  instruction: (_v, role) =>
    isClinical(role) ? "Vložte poznámky do správných polí formuláře SBAR." : "Vložte poznámky do správných částí zápisu z porady.",
  hint: () => "Poznámku přetáhněte do pole. Nebo na ni klikněte a pak na pole.",
  help: (_v, role) =>
    isClinical(role)
      ? "S = co se děje teď, B = co bylo předtím, A = co si o tom myslíte, R = co potřebujete od kolegy. Ukazujeme vám, kam patří první poznámka."
      : "Téma = o čem se jednalo, Co zaznělo = názory a informace, Rozhodnutí = na čem se shodli, Úkol = kdo co do kdy udělá. Ukazujeme vám, kam patří první poznámka.",
  helpAfterMs: 25_000,
  completion: "auto",
  retry: "keep",
  retryText: () => "Některá poznámka patří do jiného pole. Podívejte se na popisky polí.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    hint: () => "Klepněte na poznámku a vyberte, kam patří.",
    help: (_v, role) =>
      isClinical(role)
        ? "S = co se děje teď, B = co bylo předtím, A = co si o tom myslíte, R = co potřebujete od kolegy. Klepněte na označenou poznámku a vyberte zvýrazněné pole."
        : "Téma = o čem se jednalo, Co zaznělo = názory a informace, Rozhodnutí = na čem se shodli, Úkol = kdo co do kdy udělá. Klepněte na označenou poznámku a vyberte zvýrazněné pole.",
  },
};
