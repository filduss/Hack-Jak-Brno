import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    situations: [
      { id: "s1", text: "Pacientovi na pokoji 12 se náhle zhoršil stav, potřebujete lékaře hned.", correct: "phone", urgent: true },
      { id: "s2", text: "Chcete všem z oddělení připomenout zítřejší školení NIS.", correct: "chat", urgent: false },
      { id: "s3", text: "Žádáte personální oddělení o potvrzení o zaměstnání (formální, s přílohou).", correct: "email", urgent: false },
    ],
  },
  {
    situations: [
      { id: "s1", text: "Laboratoř hlásí kritickou hodnotu draslíku, lékař o ní musí vědět okamžitě.", correct: "phone", urgent: true },
      { id: "s2", text: "Dáváte týmu vědět, že kuchyňka bude dnes odpoledne zavřená.", correct: "chat", urgent: false },
      { id: "s3", text: "Posíláte vedoucí podepsanou žádost o dovolenou.", correct: "email", urgent: false },
    ],
  },
  {
    situations: [
      { id: "s1", text: "Defibrilátor na chodbě před službou hlásí chybu.", correct: "phone", urgent: true },
      { id: "s2", text: "Chcete týmu sdílet nové informace o parkování.", correct: "chat", urgent: false },
      { id: "s3", text: "Posíláte hlášení o mimořádné události na oddělení kvality.", correct: "email", urgent: false },
    ],
  },
];

export const CHANNELS = [
  { id: "phone", label: "📞 Telefon", helpLabel: "naléhavé" },
  { id: "chat", label: "💬 Týmový chat oddělení", helpLabel: "pro celý tým" },
  { id: "email", label: "✉️ E-mail", helpLabel: "formální" },
] as const;
