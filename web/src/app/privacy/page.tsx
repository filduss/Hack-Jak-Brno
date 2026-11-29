import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ButtonLink, Heading, Lead, Screen } from "@/components/ui";
import { CONSENT_VERSION, CONTROLLER, SUPERVISORY_AUTHORITY, TO_BE_FILLED } from "@/lib/consent";

// The full privacy notice in plain Czech (GDPR Art. 12–13), second layer behind the consent
// checkbox on the start screen. Keep it true to what the code does; when its meaning changes,
// bump CONSENT_VERSION in src/lib/consent.ts.
// TODO(FN Brno): DPO contact, retention period, server operator, DPO confirmation of the legal
// basis. Until then the page shows TO_BE_FILLED in their place.
// Decision: docs/notes/2026-11-28-1120-honza-participation-consent.md

export const metadata: Metadata = { title: "Podmínky a ochrana údajů · Myška" };

const LINK = "font-medium text-accent underline underline-offset-4";

const todo = (value: string | null) => value ?? <em>{TO_BE_FILLED}</em>;

const SECTIONS: { title: string; body: ReactNode }[] = [
  {
    title: "Kdo za tím stojí",
    body: (
      <>
        Správcem údajů je {CONTROLLER.name}, {CONTROLLER.address}, IČO {CONTROLLER.ico}. Pověřenec pro ochranu osobních
        údajů: {todo(CONTROLLER.dpoContact)}.
      </>
    ),
  },
  {
    title: "K čemu to slouží",
    body: "Abychom věděli, kde pomoct se školením před novým nemocničním systémem, a mohli školení připravit podle pracovišť. Nejde o hodnocení vaší práce. Výsledky se nepoužijí k osobnímu hodnocení, odměňování ani jiným personálním rozhodnutím.",
  },
  {
    title: "Účast je dobrovolná",
    body: "Zpracováváme údaje na základě vašeho souhlasu (čl. 6 odst. 1 písm. a) GDPR), který dáte zaškrtnutím na úvodní obrazovce. Když se nezúčastníte, skončíte v půlce nebo souhlas později odvoláte, nebude to mít žádné následky. Ptáme se jen na věci, které souvisí s vaší prací (§ 316 zákoníku práce). Přihláška IT mentora má vlastní, samostatný souhlas.",
  },
  {
    title: "Co ukládáme",
    body: "Pracoviště a skupinu pozic (lékařské, nelékařské, administrativní), které vyberete, zda jste posouzení dělali na počítači, nebo na telefonu (poznáme to podle velikosti obrazovky, nic dalšího o zařízení neukládáme), a u každé úlohy, jak dopadla a jak dlouho trvala (délka o výsledku nerozhoduje, pomáhá nám jen úlohy vylepšovat). Dále kdy a s jakou verzí těchto podmínek jste souhlasili, abychom mohli souhlas doložit. Nic víc.",
  },
  {
    title: "Co neukládáme",
    body: "Jméno ani kontakt (jedinou výjimkou je přihláška mentora níže, kterou vyplníte sami), e-mail, rodné číslo ani adresu vašeho počítače. Ani konkrétní profesi: skupina pozic jen upraví znění úloh. Kód je pro všechny stejný, takže z něj nikdo nepozná, kdo jste. Nezjišťujeme nic o vašem zdraví.",
  },
  {
    title: "Dotazník na konci",
    body: "Všechny otázky jsou nepovinné. Hvězdičky, váš vzkaz a odpověď, jak se díváte na nový systém, ukládáme zvlášť: bez vazby na vaše výsledky, pracoviště i čas vyplnění. Ukládáme také, kterou sadu otázek jste podle výsledku dostali. Vedení to vše vidí jen jako souhrn, až od pěti odpovědí a až po skončení průzkumu. Zda vás zajímá SPIS, neukládáme vůbec.",
  },
  {
    title: "Přihláška IT mentora",
    body: "Když se sami přihlásíte jako IT mentor pro kolegy a zaškrtnete souhlas, uložíme vaše jméno, pracoviště a pracovní e-mail nebo telefon, pokud ho vyplníte (je nepovinný), aby se vám projektový tým mohl ozvat. Místo psaní se můžete přihlásit pracovním účtem Microsoft: z účtu převezmeme jen jméno a pracovní e-mail a poznamenáme si, že pocházejí z účtu. Hned potom vás z účtu odhlásíme a nic dalšího z něj neukládáme. Ukládáme je odděleně od vašich výsledků a tým je uvidí až po skončení průzkumu. Souhlas můžete kdykoli odvolat u projektového týmu nebo u pověřence a jméno i kontakt smažeme.",
  },
  {
    title: "Kdo co vidí",
    body: "Své výsledky vidíte jen vy. Vedení vidí jen souhrn za celé pracoviště, až od pěti lidí a až po skončení průzkumu. Výsledky z počítače a z telefonu vedení vidí zvlášť, protože úkoly jsou na nich jinak uspořádané. Když zaškrtnete více pracovišť, započítáme vaše výsledky do souhrnu každého z nich. Vedení vidí také orientační stupeň připravenosti pracoviště. Počítá se jen ze souhrnu a nikdy z výsledků jednotlivců. Údaje nikomu mimo nemocnici nepředáváme.",
  },
  {
    title: "Nerozhoduje o vás počítač",
    body: "Výsledek je jen nabídka kurzů pro vás. Nikomu nic automaticky nepřiděluje, nehlásí ani neomezuje (čl. 22 GDPR). Počítá ho jednoduché, vysvětlitelné pravidlo, ne umělá inteligence. Z toho, jak úlohy děláte (rychlost, pohyby myši), nevyvozujeme vaše pocity ani postoje.",
  },
  {
    title: "Kde jsou data uložena",
    body: (
      <>
        Ukázková verze běží na serverech ve Frankfurtu (EU) a obsahuje jen vymyšlená data. Provozovatel serverů si krátce
        vede technické záznamy o přístupech. Při skutečném použití poběží aplikace na serverech nemocnice nebo v EU a
        údaje neopustí Evropskou unii. Provozovatel serverů při skutečném použití: {todo(CONTROLLER.processor)}.
      </>
    ),
  },
  {
    title: "Jak dlouho",
    body: (
      <>
        Po vyhodnocení průzkum smažeme i se všemi odpověďmi, dotazníky a přihláškami mentorů. Nejdéle:{" "}
        {todo(CONTROLLER.retention)}. Cookie zmizí, když zavřete prohlížeč.
      </>
    ),
  },
  {
    title: "Vaše práva",
    body: (
      <>
        Máte právo na přístup ke svým údajům, jejich opravu, výmaz, omezení zpracování a přenositelnost a můžete
        kdykoli odvolat souhlas. Odvolání neplatí zpětně. Protože nevíme, kdo jste, najdeme vaše odpovědi jen do
        zavření prohlížeče (čl. 11 GDPR): na obrazovce s výsledkem je proto tlačítko „Smazat mé odpovědi“. Po zavření
        prohlížeče už odpovědi nikomu nepřiřadíme. U přihlášky mentora se obraťte na projektový tým nebo na pověřence.
      </>
    ),
  },
  {
    title: "Stížnost",
    body: (
      <>
        Pokud si myslíte, že s údaji nezacházíme správně, můžete se obrátit na {SUPERVISORY_AUTHORITY.name},{" "}
        {SUPERVISORY_AUTHORITY.address},{" "}
        <a href={SUPERVISORY_AUTHORITY.url} className={LINK}>
          uoou.gov.cz
        </a>
        .
      </>
    ),
  },
  {
    title: "Cookies",
    body: "Jen jednu nutnou, aby aplikace věděla, kde v posouzení jste. Zmizí, když zavřete prohlížeč. Když se jako IT mentor přihlásíte účtem Microsoft, nastavíme na 10 minut ještě jednu technickou cookie, která přihlášení zabezpečí; po návratu ji smažeme.",
  },
];

/** Data map (field → purpose → how long): makes the DPIA FN Brno must do before real use easier. */
const DATA_MAP: { what: string; why: string; howLong: string }[] = [
  {
    what: "Pracoviště, skupina pozic a typ zařízení (počítač / telefon)",
    why: "Souhrny za pracoviště a zvlášť za počítač a telefon, znění úloh",
    howLong: "Do smazání průzkumu",
  },
  {
    what: "Výsledky úloh a jejich délka",
    why: "Váš výsledek a kurzy, souhrny pro vedení; délka jen pro vylepšení úloh (o výsledku nerozhoduje)",
    howLong: "Do smazání průzkumu nebo do „Smazat mé odpovědi“",
  },
  {
    // Not stored anywhere: held in the open tab's memory for the "Podrobně" result view only.
    what: "Podrobný rozbor úkolů (co jste v úkolu udělali)",
    why: "Ukázat vám hned po testu, co se povedlo a jak se to hodnotilo",
    howLong: "Neukládá se: zůstává jen v otevřené kartě prohlížeče, do obnovení stránky nebo odchodu",
  },
  {
    what: "Verze podmínek a čas souhlasu",
    why: "Doložit, že jste souhlasili",
    howLong: "Do smazání průzkumu nebo do „Smazat mé odpovědi“",
  },
  {
    what: "Hvězdičky, vzkaz, pohled na změnu a která sada otázek se ukázala",
    why: "Vylepšit posouzení a podporu při změně",
    howLong: "Do smazání průzkumu",
  },
  {
    what: "Jméno, pracoviště a nepovinný kontakt IT mentora (u přihlášení účtem Microsoft jméno a pracovní e-mail z účtu a údaj, že jsou z účtu)",
    why: "Kontakt kvůli mentorství",
    howLong: "Do odvolání souhlasu, nejdéle do smazání průzkumu",
  },
  {
    what: "Cookie s náhodným číslem relace",
    why: "Vědět, kde v posouzení jste",
    howLong: "Do zavření prohlížeče",
  },
];

export default function PrivacyPage() {
  return (
    <Screen>
      <Heading>Podmínky účasti a ochrana údajů</Heading>
      <Lead>Krátce a srozumitelně.</Lead>
      <dl className="mt-10 space-y-7">
        {SECTIONS.map((s) => (
          <div key={s.title}>
            <dt className="text-lg font-semibold">{s.title}</dt>
            <dd className="mt-1 text-lg text-ink-muted">{s.body}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-12 text-2xl font-semibold tracking-tight">Přehled údajů</h2>
      <ul className="mt-5 divide-y divide-line rounded-3xl border border-line bg-surface">
        {DATA_MAP.map((d) => (
          <li key={d.what} className="px-6 py-4">
            <p className="text-lg font-semibold">{d.what}</p>
            <p className="mt-1 text-base text-ink-muted">Proč: {d.why}</p>
            <p className="text-base text-ink-muted">Jak dlouho: {d.howLong}</p>
          </li>
        ))}
      </ul>

      <p className="mt-10 text-base text-ink-muted">
        Verze podmínek z {Number(CONSENT_VERSION.slice(8, 10))}. {Number(CONSENT_VERSION.slice(5, 7))}.{" "}
        {CONSENT_VERSION.slice(0, 4)}.
      </p>
      <ButtonLink href="/" variant="secondary" className="mt-8">
        Zpět
      </ButtonLink>
    </Screen>
  );
}
