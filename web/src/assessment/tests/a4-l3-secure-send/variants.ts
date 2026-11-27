import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    addressBook: [
      { id: "a1", label: "Petr Malý <petr.maly.soukromy@email.example>", kind: "private", external: true },
      { id: "a2", label: "MUDr. Petr Malý <petr.maly@fnbrno.cz>", kind: "correct", external: false },
      { id: "a3", label: "Petra Malá <petra.mala@fnbrno.cz>", kind: "other", external: false },
    ],
    files: [
      { id: "f1", name: "Vysledky_INT-A_vsichni_pacienti.xlsx", kind: "whole" },
      { id: "f2", name: "Vysledky_pacient_K.pdf", kind: "single" },
      { id: "f3", name: "Rozpis_sluzeb_prosinec.xlsx", kind: "other" },
    ],
    initial: { to: ["a1"], cc: [], subject: "Výsledky pacienta K. – konzultace", attachments: ["f1"], encrypted: false },
    body: "Ahoj Petře, posílám výsledky k zítřejší konzultaci. Díky, J.",
    encryptRequired: false,
    problems: ["badRecipient", "wrongAttachment"],
  },
  {
    addressBook: [
      { id: "a1", label: "MUDr. Petr Malý <petr.maly@fnbrno.cz>", kind: "correct", external: false },
      { id: "a2", label: "Jana Kratochvílová (dcera pacienta) <jana.k@email.example>", kind: "relative", external: true },
      { id: "a3", label: "Bc. Jana Svobodová <jana.svobodova@fnbrno.cz>", kind: "other", external: false },
    ],
    files: [
      { id: "f1", name: "Vysledky_pacient_Kratochvil.pdf", kind: "single" },
      { id: "f2", name: "Vysledky_INT-A_vsichni_pacienti.xlsx", kind: "whole" },
    ],
    initial: { to: ["a1"], cc: ["a2"], subject: "Výsledky – Karel Kratochvíl, RČ 460312/0000", attachments: ["f1"], encrypted: false },
    body: "Dobrý den, posílám výsledky pana Kratochvíla k posouzení.",
    encryptRequired: false,
    problems: ["ccRelative", "idInSubject"],
  },
  {
    addressBook: [
      { id: "a1", label: "MUDr. Alena Horská (Nemocnice Jih) <horska@nemocnice-jih.example>", kind: "correct", external: true },
      { id: "a2", label: "Alena Horská <alena.horska@email.example>", kind: "private", external: true },
    ],
    files: [
      { id: "f1", name: "Vysledky_INT-A_vsichni_pacienti.xlsx", kind: "whole" },
      { id: "f2", name: "Vysledky_pacient_B.pdf", kind: "single" },
    ],
    initial: { to: ["a1"], cc: [], subject: "Konzultace – pacient B.", attachments: ["f1"], encrypted: false },
    body: "Dobrý den, paní doktorko, posílám výsledky pacienta B. ke konzultaci.",
    encryptRequired: true,
    problems: ["wrongAttachment", "notEncrypted"],
  },
];
