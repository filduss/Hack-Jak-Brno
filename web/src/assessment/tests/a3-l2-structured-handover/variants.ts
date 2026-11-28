import type { Role } from "../../test-types";
import type { Field, VariantData } from "./score";

const SBAR: Field[] = [
  { id: "S", label: "S – Situace", hint: "Co se děje teď?" },
  { id: "B", label: "B – Anamnéza", hint: "Co je důležité z předchozího?" },
  { id: "A", label: "A – Zhodnocení", hint: "Co si o tom myslím?" },
  { id: "R", label: "R – Doporučení", hint: "Co od tebe potřebuji?" },
];
const MINUTES: Field[] = [
  { id: "T", label: "Téma", hint: "O čem se jednalo?" },
  { id: "C", label: "Co zaznělo", hint: "Informace a názory" },
  { id: "D", label: "Rozhodnutí", hint: "Na čem jsme se shodli?" },
  { id: "U", label: "Úkol a termín", hint: "Kdo, co, do kdy?" },
];

export const CLINICAL: VariantData[] = [
  {
    skin: "clinical", formTitle: "Předání služby (SBAR)", fields: SBAR,
    snippets: [
      { id: "n1", field: "S", text: "Pan K., 78 let, od rána zmatený, saturace 89 %." },
      { id: "n2", field: "B", text: "3. den hospitalizace pro zápal plic, diabetik na inzulinu." },
      { id: "n3", field: "A", text: "Suspektní zhoršení dýchání, možná i hypoglykémie." },
      { id: "n4", field: "R", text: "Prosím o kontrolu lékařem do 30 minut a změření glykémie." },
    ],
  },
  {
    skin: "clinical", formTitle: "Předání služby (SBAR)", fields: SBAR,
    snippets: [
      { id: "n1", field: "S", text: "Paní N., 64 let, 2 hodiny po operaci kyčle, bolest 8/10." },
      { id: "n2", field: "B", text: "Operována dnes ráno, alergie na morfin, jinak zdravá." },
      { id: "n3", field: "A", text: "Bolest není dostatečně tlumená, pacientka je neklidná." },
      { id: "n4", field: "R", text: "Prosím o přehodnocení léčby bolesti lékařem do 15 minut." },
    ],
  },
  {
    skin: "clinical", formTitle: "Předání služby (SBAR)", fields: SBAR,
    snippets: [
      { id: "n1", field: "S", text: "Pan B., 81 let, teplota 39,1 °C, třesavka." },
      { id: "n2", field: "B", text: "5. den po zavedení močového katétru, diabetik." },
      { id: "n3", field: "A", text: "Podezření na infekci močových cest od katétru." },
      { id: "n4", field: "R", text: "Prosím o odběr hemokultur a kontrolu lékařem." },
    ],
  },
];

export const ADMIN: VariantData[] = [
  {
    skin: "admin", formTitle: "Zápis z porady", fields: MINUTES,
    snippets: [
      { id: "n1", field: "T", text: "Spuštění nového NIS na oddělení INT-A." },
      { id: "n2", field: "C", text: "Sestry upozornily, že školení koliduje s noční službou." },
      { id: "n3", field: "D", text: "Školení se přesouvá na 9. 12. dopoledne." },
      { id: "n4", field: "U", text: "Jana Svobodová pošle novou pozvánku na školení do pátku." },
    ],
  },
  {
    skin: "admin", formTitle: "Zápis z porady", fields: MINUTES,
    snippets: [
      { id: "n1", field: "T", text: "Přechod objednávání materiálu do NIS." },
      { id: "n2", field: "C", text: "Sklad hlásí, že staré kódy položek nebudou fungovat." },
      { id: "n3", field: "D", text: "Od ledna se materiál objednává jen přes NIS." },
      { id: "n4", field: "U", text: "Tomáš Novotný připraví převodní tabulku kódů do 15. 12." },
    ],
  },
  {
    skin: "admin", formTitle: "Zápis z porady", fields: MINUTES,
    snippets: [
      { id: "n1", field: "T", text: "Přístup do NIS pro nové zaměstnance." },
      { id: "n2", field: "C", text: "Noví kolegové čekají na účet do NIS až týden." },
      { id: "n3", field: "D", text: "Účty bude zakládat personální oddělení už při nástupu." },
      { id: "n4", field: "U", text: "Eva Králová upraví nástupní formulář do konce měsíce." },
    ],
  },
];

export const isClinical = (role: Role) => role === "medical" || role === "nonmedical";
export const getVariant = (variant: number, role: Role) => (isClinical(role) ? CLINICAL[variant] : ADMIN[variant]);
