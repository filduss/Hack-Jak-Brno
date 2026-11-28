// Feedback on the result screen: what the person just did, what went well, and how to grow.
// Pure data + one pure function over the answers already stored (no new data, nothing inferred
// from behaviour: only the task outcome, AI Act Art. 5(1)(f)). Only the employee sees it.
//
// Sources: DigComp 3.0 (JRC144121, CC BY 4.0), Table 3 (proficiency levels) and the competence
// statements of Section 3, condensed into plain Czech for hospital staff. The per-task tips are
// variant-independent versions of each test's help text (src/assessment/tests/*/definition.ts).
// Tone: formal "vy", never "špatně" / "chyba" / "neúspěch". A task not solved is "Ještě ne"
// (growth mindset: not yet, rather than failed). Decision note:
// docs/notes/2026-11-28-1304-honza-richer-result-feedback.md
import { AREAS } from "./areas";
import { followupBand, type FollowupBand } from "./followup";
import { catalogueEntry } from "./tests/catalogue";
import type { Role } from "./test-types";
import type { AreaId, AreaLevel, ScoredAnswer } from "./types";
import type { AreaDetails, AreaScores } from "./scoring";

/** DigComp 3.0 Table 3, in plain Czech. Highly advanced: we never claim "leading others" (P5). */
export const LEVEL_MEANING_CS: Record<AreaLevel, string> = {
  below_basic: "Tady teprve začínáte. První kroky se nejlépe učí s někým vedle sebe, a to je úplně v pořádku.",
  basic: "Jednoduché úkoly zvládáte, a když je potřeba, víte, kde si říct o pomoc.",
  intermediate: "Běžné úkoly a jasně zadané problémy zvládáte sami.",
  advanced: "Poradíte si i ve složitějších situacích a můžete pomoct kolegům.",
  highly_advanced: "Zvládáte i složité a odborné situace.",
};

/** DigComp 3.0 competence names (Table 2), shortened into plain Czech. */
export const COMPETENCE_CS: Record<string, string> = {
  "1.1": "Hledání informací",
  "1.2": "Ověřování informací",
  "1.3": "Práce se soubory a daty",
  "2.1": "Komunikace přes počítač",
  "2.2": "Sdílení informací",
  "2.3": "Elektronické služby a vaše práva",
  "2.4": "Spolupráce v týmu",
  "2.5": "Chování a tón v online prostředí",
  "2.6": "Digitální identita",
  "3.1": "Tvorba obsahu",
  "3.2": "Úprava dokumentů",
  "3.4": "Automatizace a postupy",
  "4.1": "Ochrana počítače a účtů",
  "4.2": "Ochrana osobních údajů",
  "4.3": "Zdraví a pohoda při práci s technikou",
  "4.4": "Dopad techniky na životní prostředí",
  "5.1": "Řešení technických potíží",
  "5.2": "Přizpůsobení techniky potřebám lidí",
  "5.3": "Tvořivé využití techniky",
  "5.4": "Rozvoj vlastních digitálních dovedností",
};

type AreaInfo = {
  /** What the area means in a hospital day (from the DigComp area descriptor). */
  aboutCs: string;
  /** The next step from each level, condensed from the DigComp competence statements one level up. */
  nextCs: Record<AreaLevel, string>;
};

export const AREA_INFO: Record<AreaId, AreaInfo> = {
  1: {
    aboutCs: "Najít, co potřebujete, poznat, čemu věřit, a mít soubory v pořádku.",
    nextCs: {
      below_basic: "Zkuste s kolegou uložit, najít a přesunout soubor. Stačí pár opakování a půjde to samo.",
      basic:
        "Zkoušejte hledat přesněji: zadejte konkrétní slovo a výsledky zužte filtrem (např. jen platné dokumenty).",
      intermediate: "U shrnutí od AI a u zdrojů z internetu si zvykněte ověřovat údaje proti původnímu zdroji.",
      advanced: "Porovnávejte více zdrojů a pomozte kolegům poznat ty spolehlivé.",
      highly_advanced: "Sledujte novinky v nástrojích pro hledání a ověřování informací.",
    },
  },
  2: {
    aboutCs: "Domluvit se s kolegy, poslat a sdílet věci správným kanálem a bezpečně.",
    nextCs: {
      below_basic: "Vyzkoušejte si s kolegou poslat zprávu a přiložit k ní soubor.",
      basic: "Než něco pošlete, zvažte kanál: naléhavé telefonem, pro tým do chatu, formální věci e-mailem.",
      intermediate: "U online porad a sdílených složek si všímejte, kdo má přístup a co se nahrává.",
      advanced: "Nastavujte sdílení přesně podle potřeby týmu a poraďte s ním ostatním.",
      highly_advanced: "Sledujte, jak se mění nástroje pro spolupráci, včetně funkcí AI.",
    },
  },
  3: {
    aboutCs: "Napsat a upravit dokument, vyplnit formulář a nechat počítač dělat rutinu za vás.",
    nextCs: {
      below_basic: "Zkuste s kolegou otevřít dokument, změnit v něm slovo a uložit ho.",
      basic: "Procvičte kopírování a vkládání (pravé tlačítko myši nebo Ctrl+C a Ctrl+V), třeba z e-mailu do dokumentu.",
      intermediate: "Zkuste si nechat rutinu udělat počítačem, třeba pravidlem, které třídí e-maily.",
      advanced: "Vyzkoušejte v tabulkách podmíněné formátování: hodnoty mimo normu se pak zvýrazní samy.",
      highly_advanced: "Sdílejte s kolegy, jak tvořit přehledné a přístupné dokumenty.",
    },
  },
  4: {
    aboutCs: "Chránit počítač, účty a hlavně údaje pacientů.",
    nextCs: {
      below_basic: "Začněte jedním zvykem: když odcházíte od počítače, zamkněte ho (klávesy Windows + L).",
      basic: "U každého nečekaného e-mailu se podívejte, kdo ho skutečně poslal a kam vede odkaz.",
      intermediate: "Před odesláním údajů pacienta zkontrolujte adresáta, kopii a přílohu.",
      advanced: "Nikdy nikomu nedávejte kód ani schválení přihlášení, ani „technikovi z IT“ do telefonu.",
      highly_advanced: "Sledujte nové triky podvodníků, včetně hlasu napodobeného pomocí AI.",
    },
  },
  5: {
    aboutCs: "Poradit si, když něco nefunguje, a přizpůsobit počítač sobě i kolegům.",
    nextCs: {
      below_basic: "Když něco nejde, nebojte se zeptat. Pomoc si říká každý, i ti nejzkušenější.",
      basic: "Zkuste si zvětšit písmo nebo zapnout tmavý režim. Počítač se má přizpůsobit vám.",
      intermediate: "Když se systém nenačte, zkontrolujte nejdřív síť, datum a čas. To vyřeší hodně potíží.",
      advanced: "Všímejte si, jaké pomůcky by usnadnily práci kolegům (lupa, diktování, titulky).",
      highly_advanced: "Pomáhejte kolegům najít techniku, která jim sedí.",
    },
  },
};

type TaskInfo = {
  /** The situation in one short line, as the person saw it. */
  situationCs: (role: Role) => string;
  /** How to do it next time: a variant-independent version of the test's help. */
  tipCs: (role: Role) => string;
};

const same = (s: string) => () => s;

export const TASK_INFO: Record<string, TaskInfo> = {
  "A1-L1-move-file": {
    situationCs: same("Přesunout stažený soubor do správné složky"),
    tipCs: same("Soubor chyťte myší a přetáhněte na složku. Pozor na složky s podobným názvem."),
  },
  "A1-L2-search-guideline": {
    situationCs: same("Zobrazit v seznamu souborů jen jeden typ"),
    tipCs: same("Klikněte na Filtr a u Typ vyberte, co hledáte. Seznam pak ukáže jen to."),
  },
  "A1-L3-check-ai-summary": {
    situationCs: same("Zkontrolovat shrnutí tabulky, které napsala AI"),
    tipCs: same(
      "Porovnejte každou větu s tabulkou. AI umí napsat přesvědčivou větu, která nesedí. Kontrola je na člověku.",
    ),
  },
  "A1-L4-source-triage": {
    situationCs: same("Seřadit zdroje podle spolehlivosti"),
    tipCs: same(
      "Nahoru stránka úřadu, pak Wikipedie (uvádí zdroje), pak odpověď AI bez zdrojů, dolů příspěvek ze sociální sítě. Rozhoduje, kdo za informací ručí.",
    ),
  },
  "A2-L1-send-file-chat": {
    situationCs: same("Poslat kolegovi soubor v chatu"),
    tipCs: same("Klikněte na sponku 📎, vyberte soubor a klikněte Odeslat."),
  },
  "A2-L2-reply-all": {
    situationCs: same("Odpovědět jen odesílateli"),
    tipCs: same(
      "Odpovědět jde jen odesílateli, Odpovědět všem i všem v poli Komu. U e-mailu pro celé oddělení většinou stačí Odpovědět.",
    ),
  },
  "A2-L3-share-document": {
    situationCs: same("Nasdílet dokument jen jednomu kolegovi"),
    tipCs: same(
      "Když dokument posíláte jednomu člověku, zvolte v okně Sdílet „Jen pozvaní lidé“. „Kdokoli s odkazem“ otevře dokument každému, komu se odkaz dostane.",
    ),
  },
  "A2-L4-share-permissions": {
    situationCs: same("Nastavit sdílení složky podle zadání"),
    tipCs: same(
      "Čtěte zadání řádek po řádku a každé skupině dejte právě ta práva, která potřebuje. Externistům nastavte platnost.",
    ),
  },
  "A3-L1-bold-allergy": {
    situationCs: same("Zvýraznit důležité slovo v dokumentu a uložit"),
    tipCs: same("Dvakrát klikněte na slovo, pak na tlačítko B a nakonec na Uložit."),
  },
  "A3-L2-insert-from-mail": {
    situationCs: same("Zkopírovat údaje z e-mailu do dokumentu"),
    tipCs: same(
      "Klikněte na text, pravým tlačítkem myši zvolte Kopírovat (nebo Ctrl+C). Klikněte na místo v dokumentu a zvolte Vložit (nebo Ctrl+V).",
    ),
  },
  "A3-L3-mail-rule": {
    situationCs: same("Nastavit pravidlo, které samo třídí e-maily"),
    tipCs: same(
      "Nejdřív podmínky (od koho, jaký předmět), pak akce (barva, složka, upozornění). Náhled ukáže, co pravidlo zachytí.",
    ),
  },
  "A3-L4-conditional-format": {
    situationCs: same("Nastavit v tabulce, aby se hodnoty mimo normu zvýraznily samy"),
    tipCs: same(
      "Označte celý sloupec (klikněte na jeho písmeno), pak Podmíněné formátování → Větší než / Menší než a zadejte hranici. Ruční barva se při změně čísel nepřizpůsobí.",
    ),
  },
  "A4-L1-lock-screen": {
    situationCs: same("Rychle a bezpečně odejít od počítače"),
    tipCs: same(
      "Zamkněte obrazovku: Start → Zamknout, nebo klávesy Windows + L. Nic se nezavře a po návratu hned pokračujete.",
    ),
  },
  "A4-L2-phishing": {
    situationCs: same("Poznat podvodný e-mail"),
    tipCs: same(
      "Podívejte se na adresu odesílatele a odkazů. Nemocniční adresy končí na fnbrno.cz. Když nekončí, e-mail nahlaste.",
    ),
  },
  "A4-L3-review-mail": {
    situationCs: same("Zkontrolovat e-mail kolegyně s údaji pacienta před odesláním"),
    tipCs: same(
      "Projděte adresáta (pracovní adresa), kopii, předmět a text (jen tento pacient, bez rodného čísla), přílohy a šifrování mimo nemocnici.",
    ),
  },
  "A4-L4-mfa-vishing": {
    situationCs: same("Telefonát od „IT“ a žádost o schválení přihlášení"),
    tipCs: same(
      "Přihlášení, které jste nezačali, odmítněte. Nahlaste to IT bezpečnosti a změňte heslo. Kód nikomu nedávejte.",
    ),
  },
  "A5-L1-power-on": {
    situationCs: same("Zapnout monitor nebo počítač, když je obrazovka černá"),
    tipCs: same(
      "Podívejte se na kontrolky u tlačítek napájení (značka ⏻). Zapněte to, u čeho kontrolka nesvítí. Hláška „Žádný signál“ znamená, že je vypnutý počítač.",
    ),
  },
  "A5-L2-adjust-setting": {
    situationCs: same("Upravit počítač podle potřeby kolegyně"),
    tipCs: same(
      "Velikost písma, tmavý režim i diktování najdete v nastavení (⚙). Písmo zvětšíte i klávesami Ctrl a +.",
    ),
  },
  "A5-L3-helpdesk-ticket": {
    situationCs: same("Nahlásit problém z pracoviště na IT"),
    tipCs: same(
      "IT potřebuje přesné znění hlášky, číslo počítače nebo přihlašovací jméno, co už jste zkusili a zda to jinde funguje. Heslo ani údaje o pacientech či kolezích nikdy neposílejte.",
    ),
  },
  "A5-L4-printer-trouble": {
    situationCs: same("Zjistit, proč se dokument nevytiskl, a opravit to"),
    tipCs: same(
      "Otevřete Tiskárny a podívejte se na stav: pozastavenou tiskárnu spusťte, úlohu s chybou zrušte, a když dokument odešel na jinou tiskárnu, vytiskněte ho znovu na správné.",
    ),
  },
};

export type TaskStatus = "solved" | "partly" | "not_yet";

export const TASK_STATUS_CS: Record<TaskStatus, string> = {
  solved: "Zvládnuto",
  partly: "Zčásti",
  not_yet: "Ještě ne",
};

/** DigComp level of a task, as the person sees it next to the task. */
export const TASK_LEVEL_CS: Record<string, string> = {
  basic: "základní úkol",
  intermediate: "středně těžký úkol",
  advanced: "pokročilý úkol",
  highly_advanced: "velmi náročný úkol",
};

export type TaskFeedback = {
  /** Position in the run and the stored outcome: the detailed view matches the tab's report by them. */
  seq: number;
  outcome: string;
  taskId: string;
  level: string;
  status: TaskStatus;
  situationCs: string;
  competenceCs?: string;
  /** Only for tasks that are not fully solved. */
  tipCs?: string;
};

export type AreaFeedback = {
  area: AreaId;
  nameCs: string;
  aboutCs: string;
  level: AreaLevel;
  meaningCs: string;
  nextCs: string;
  tasks: TaskFeedback[];
};

export type Tone = "first_steps" | "good_base" | "strong";

export type ResultFeedback = {
  tone: Tone;
  solvedCount: number;
  taskCount: number;
  areas: AreaFeedback[];
  /** Up to 3 solved tasks, hardest first: "na tomhle můžete stavět". */
  strengths: TaskFeedback[];
  /** Up to 3 tasks not fully solved, easiest first, each with its tip: the quick view's next steps. */
  growth: TaskFeedback[];
};

type StoredAnswer = ScoredAnswer & { taskId: string };

function statusOf(outcome: string): TaskStatus {
  if (outcome === "pass" || outcome === "correct") return "solved";
  if (outcome === "ok" || outcome === "partially_correct") return "partly";
  return "not_yet";
}

/**
 * Tone of the headline, from the same plain rule as the questionnaire bands (followup.ts), so the
 * screens agree. Only wording: never stored, never shown as a label.
 */
export function toneOf(details: AreaDetails): Tone {
  const scores: AreaScores = {};
  for (const [id, d] of Object.entries(details)) scores[Number(id) as AreaId] = d.level;
  return TONE_OF_BAND[followupBand(scores)];
}

const TONE_OF_BAND: Record<FollowupBand, Tone> = {
  support: "first_steps",
  middle: "good_base",
  share: "strong",
};

export function buildResultFeedback(answers: StoredAnswer[], details: AreaDetails, role: Role | null): ResultFeedback {
  const r: Role = role ?? "nonmedical";
  const ordered = [...answers].sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0));
  const tasks: (TaskFeedback & { area: number })[] = ordered.map((a, i) => {
    const info = TASK_INFO[a.taskId];
    const status = statusOf(a.outcome);
    const competence = catalogueEntry(a.taskId)?.competence;
    return {
      area: a.area,
      seq: a.seq ?? i,
      outcome: a.outcome,
      taskId: a.taskId,
      level: a.level,
      status,
      situationCs: info?.situationCs(r) ?? "Úkol z nemocničního dne",
      competenceCs: competence ? COMPETENCE_CS[competence] : undefined,
      tipCs: status === "solved" ? undefined : info?.tipCs(r),
    };
  });

  const areas: AreaFeedback[] = [];
  for (const { id, nameCs } of AREAS) {
    const level = details[id]?.level;
    if (!level) continue;
    areas.push({
      area: id,
      nameCs,
      aboutCs: AREA_INFO[id].aboutCs,
      level,
      meaningCs: LEVEL_MEANING_CS[level],
      nextCs: AREA_INFO[id].nextCs[level],
      tasks: tasks.filter((t) => t.area === id).map(({ area: _area, ...t }) => t),
    });
  }

  const LEVEL_ORDER = ["basic", "intermediate", "advanced", "highly_advanced"];
  const strengths = tasks
    .filter((t) => t.status === "solved")
    .sort((a, b) => LEVEL_ORDER.indexOf(b.level) - LEVEL_ORDER.indexOf(a.level))
    .slice(0, 3)
    .map(({ area: _area, ...t }) => t);

  // Not solved yet, easiest first: the most reachable next steps lead the quick view.
  const growth = tasks
    .filter((t) => t.status !== "solved")
    .sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level))
    .slice(0, 3)
    .map(({ area: _area, ...t }) => t);

  return {
    tone: toneOf(details),
    growth,
    solvedCount: tasks.filter((t) => t.status !== "not_yet").length,
    taskCount: tasks.length,
    areas,
    strengths,
  };
}
