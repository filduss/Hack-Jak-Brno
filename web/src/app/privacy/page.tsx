import type { Metadata } from "next";
import { ButtonLink, Heading, Lead, Screen } from "@/components/ui";

// Plain-language privacy notice (GDPR Art. 12–13 transparency).
// TODO(privacy review): controller identity, DPO contact, legal basis and retention period
// must come from FN Brno before real use. Keep this page true to what the code does.

export const metadata: Metadata = { title: "Ochrana údajů · Myška" };

const SECTIONS: { title: string; body: string }[] = [
  {
    title: "Co ukládáme",
    body: "Pracoviště a skupinu pozic (lékařské, nelékařské, administrativní), které vyberete, a u každé úlohy, jak dopadla a jak dlouho trvala (délku jen kvůli vylepšování úloh). Nic víc.",
  },
  {
    title: "Co neukládáme",
    body: "Jméno (jedinou výjimkou je přihláška mentora níže, kterou vyplníte sami), e-mail, rodné číslo ani adresu vašeho počítače. Ani konkrétní profesi: skupina pozic jen upraví znění úloh. Kód je pro všechny stejný, takže z něj nikdo nepozná, kdo jste.",
  },
  {
    title: "Dotazník na konci",
    body: "Všechny otázky jsou nepovinné. Hvězdičky, váš vzkaz a odpověď, jak se díváte na nový systém, ukládáme zvlášť: bez vazby na vaše výsledky, pracoviště i čas vyplnění. Vedení je vidí jen jako souhrn, až od pěti odpovědí a až po skončení průzkumu. Zda vás zajímá SPIS, neukládáme vůbec.",
  },
  {
    title: "Přihláška IT mentora",
    body: "Když se sami přihlásíte jako IT mentor pro kolegy, uložíme vaše jméno a pracoviště, aby se vám projektový tým mohl ozvat. Ukládáme je odděleně od vašich výsledků a tým je uvidí až po skončení průzkumu. Přihlášku můžete kdykoli zrušit u projektového týmu.",
  },
  {
    title: "Kdo co vidí",
    body: "Své výsledky vidíte jen vy. Vedení vidí jen souhrn za celé pracoviště, až od pěti lidí a až po skončení průzkumu. Vedení vidí také orientační stupeň připravenosti pracoviště. Počítá se jen ze souhrnu a nikdy z výsledků jednotlivců.",
  },
  {
    title: "K čemu to slouží",
    body: "Abychom věděli, kde pomoct se školením před novým nemocničním systémem. Nejde o hodnocení vaší práce.",
  },
  {
    title: "Kde jsou data uložena",
    body: "Ukázková verze běží na serverech ve Frankfurtu (EU) a obsahuje jen vymyšlená data. Provozovatel serverů si krátce vede technické záznamy o přístupech. Při skutečném použití poběží aplikace na serverech nemocnice nebo v EU.",
  },
  {
    title: "Cookies",
    body: "Jen jednu nutnou, aby aplikace věděla, kde v posouzení jste. Zmizí, když zavřete prohlížeč.",
  },
];

export default function PrivacyPage() {
  return (
    <Screen>
      <Heading>Jak chráníme vaše údaje</Heading>
      <Lead>Krátce a srozumitelně.</Lead>
      <dl className="mt-10 space-y-7">
        {SECTIONS.map((s) => (
          <div key={s.title}>
            <dt className="text-lg font-semibold">{s.title}</dt>
            <dd className="mt-1 text-lg text-ink-muted">{s.body}</dd>
          </div>
        ))}
      </dl>
      <ButtonLink href="/" variant="secondary" className="mt-12">
        Zpět
      </ButtonLink>
    </Screen>
  );
}
