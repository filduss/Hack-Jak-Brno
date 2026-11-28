import type { Choice, Mail, VariantData } from "./score";

// One generic inbox for every role. The canteen mail is open at the start; the training mail is unread below it.
const MAILS: Mail[] = [
  {
    id: "jidelna",
    fromName: "Jídelna",
    fromAddress: "jidelna@fnbrno.cz",
    to: "Všichni zaměstnanci",
    others: "všichni zaměstnanci",
    subject: "Jídelníček na příští týden",
    date: "dnes 7:30",
    paragraphs: ["Dobrý den,", "jídelníček na příští týden najdete na intranetu. Obědy si můžete objednat do čtvrtka."],
    signature: "Jídelna",
    unread: false,
  },
  {
    id: "skoleni",
    fromName: "Vzdělávací centrum",
    fromAddress: "vzdelavani@fnbrno.cz",
    to: "Všichni zaměstnanci oddělení (48 lidí)",
    others: "47 dalších lidí z oddělení",
    subject: "Školení – potvrďte prosím účast",
    date: "dnes 8:15",
    paragraphs: [
      "Dobrý den,",
      "příští čtvrtek v 9:00 proběhne školení v zasedací místnosti.",
      "Dejte nám prosím do pátku vědět, jestli přijdete.",
    ],
    signature: "Vzdělávací centrum",
    unread: true,
  },
  {
    id: "servis",
    fromName: "Servisní oddělení",
    fromAddress: "servis@fnbrno.cz",
    to: "Všichni zaměstnanci",
    others: "všichni zaměstnanci",
    subject: "Plánovaná odstávka tiskáren",
    date: "po",
    paragraphs: ["Dobrý den,", "v sobotu od 6:00 do 10:00 nebudou fungovat síťové tiskárny."],
    signature: "Servisní oddělení",
    unread: false,
  },
];

// One variant only: a generic office inbox that fits every role.
export const VARIANTS: VariantData[] = [{ mails: MAILS, startId: "jidelna", targetId: "skoleni" }];

export const mailById = (v: VariantData, id: string): Mail => v.mails.find((m) => m.id === id) ?? v.mails[0];

export const CHOICES: { id: Choice; label: string }[] = [
  { id: "reply", label: "Odpovědět" },
  { id: "replyAll", label: "Odpovědět všem" },
  { id: "forward", label: "Přeposlat" },
];
