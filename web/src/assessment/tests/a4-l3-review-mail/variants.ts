import type { VariantData } from "./score";

// Invented people; private and external addresses use .example. Each variant: 2 problems and at
// least one part that looks risky but is fine (tests judgement, not "mark everything").
export const VARIANTS: VariantData[] = [
  {
    colleague: "Bc. Jana Svobodová",
    request: "Posílám Petrovi Malému výsledky na zítřejší konzultaci. Můžeš mi to prosím před odesláním zkontrolovat?",
    parts: [
      { id: "to1", field: "to", text: "Petr Malý <petr.maly.soukromy@email.example>", external: true, problem: true, why: "Soukromá adresa. Výsledky pacienta patří jen na pracovní adresu ve FN." },
      { id: "cc1", field: "cc", text: "MUDr. Eva Horáková <eva.horakova@fnbrno.cz>", problem: false, why: "Pracovní adresa lékařky z oddělení, ta v kopii být může." },
      { id: "subj", field: "subject", text: "Výsledky pacienta K. – konzultace", problem: false, why: "Předmět obsahuje jen iniciálu, žádný identifikátor." },
      { id: "b1", field: "body", text: "Ahoj Petře, posílám výsledky k zítřejší konzultaci. Díky, Jana", problem: false, why: "Text je v pořádku." },
      { id: "att1", field: "attachment", text: "Vysledky_pacient_K.pdf", problem: false, why: "Výsledky jen tohoto pacienta, to je správná příloha." },
      { id: "att2", field: "attachment", text: "Vysledky_INT-A_vsichni_pacienti.xlsx", problem: true, why: "Výsledky všech pacientů oddělení. Kolega potřebuje jen jednoho." },
      { id: "sec", field: "security", text: "Šifrováno", problem: false, why: "Zpráva je šifrovaná." },
    ],
  },
  {
    colleague: "Bc. Jana Svobodová",
    request: "Posílám výsledky pana Kratochvíla doktorům ke konzultaci a dceru dávám do kopie, ať o tom ví. Mrkneš na to?",
    parts: [
      { id: "to1", field: "to", text: "MUDr. Petr Malý <petr.maly@fnbrno.cz>", problem: false, why: "Pracovní adresa ošetřujícího lékaře." },
      { id: "to2", field: "to", text: "MUDr. Alena Horská (Nemocnice Jih) <horska@nemocnice-jih.example>", external: true, problem: false, why: "Lékařka spolupracující nemocnice. Mimo FN, ale zpráva je šifrovaná, takže je to v pořádku." },
      { id: "cc1", field: "cc", text: "Jana Kratochvílová (dcera pacienta) <jana.k@email.example>", external: true, problem: true, why: "Příbuzná nemá dostávat zdravotní údaje e-mailem. Informace jí předá lékař." },
      { id: "subj", field: "subject", text: "Výsledky – Karel Kratochvíl, RČ 460312/0000", problem: true, why: "Rodné číslo a celé jméno nepatří do předmětu e-mailu." },
      { id: "b1", field: "body", text: "Dobrý den, posílám výsledky pana Kratochvíla k posouzení. Děkuji, J. Svobodová", problem: false, why: "Text je v pořádku." },
      { id: "att1", field: "attachment", text: "Vysledky_pacient_Kratochvil.pdf", problem: false, why: "Výsledky jen tohoto pacienta." },
      { id: "sec", field: "security", text: "Šifrováno", problem: false, why: "Zpráva je šifrovaná." },
    ],
  },
  {
    colleague: "Bc. Jana Svobodová",
    request: "Posílám paní doktorce Horské z Nemocnice Jih výsledky pacienta B. ke konzultaci. Podíváš se na to, než to odešlu?",
    parts: [
      { id: "to1", field: "to", text: "MUDr. Alena Horská (Nemocnice Jih) <horska@nemocnice-jih.example>", external: true, problem: false, why: "Pracovní adresa konzultující lékařky, to je správný adresát." },
      { id: "subj", field: "subject", text: "Konzultace – pacient B.", problem: false, why: "Předmět obsahuje jen iniciálu." },
      { id: "b1", field: "body", text: "Dobrý den, paní doktorko, posílám výsledky pacienta B. ke konzultaci.", problem: false, why: "Text je v pořádku." },
      { id: "b2", field: "body", text: "Pro srovnání: pan Josef Novák z lůžka 4 se léčí se stejnou diagnózou.", problem: true, why: "Údaje jiného pacienta do této konzultace nepatří." },
      { id: "att1", field: "attachment", text: "Vysledky_pacient_B.pdf", problem: false, why: "Výsledky jen tohoto pacienta." },
      { id: "sec", field: "security", text: "Nešifrováno", problem: true, why: "Zpráva s údaji pacienta jde mimo FN, musí být šifrovaná." },
    ],
  },
];
