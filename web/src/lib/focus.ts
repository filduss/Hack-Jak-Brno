// "Na co se zaměřit": concrete recommendations for management after a round ends.
// A plain, explainable rule over aggregates only (AI Act: no model; P9: never a person).
// Input is what the round tab already shows (share needing support per area and workplace, the
// previous round) plus per-task counts over the whole round, each hidden below MIN_GROUP_SIZE.
//
// Rule (thresholds in config.ts):
//   share ≥ FOCUS_HIGH_PCT    -> "Hlavní priorita"
//   share ≥ FOCUS_MEDIUM_PCT  -> "Doporučeno"
//   otherwise                 -> strength ("Na čem stavět")
// Ties are broken by NIS relevance (safety and information first, as in course recommendations).
//
// Content: DigComp 3.0 (Cosgrove & Cachia, JRC144121, 2025, CC BY 4.0). Every target cites the
// competence statement (CS…) it translates; actions are our adaptation for a hospital NIS rollout,
// which DigComp asks users to make (Section 1.6, Box A2 step 5).
// Decision note: docs/notes/2026-11-28-1354-honza-admin-focus-recommendations.md
import { AREAS } from "@/assessment/areas";
import { COURSES } from "@/assessment/courses";
import type { AreaId } from "@/assessment/types";
import type { NeedSupport, WorkplaceSummary } from "./aggregate";
import { FOCUS_HIGH_PCT, FOCUS_MEDIUM_PCT, FOCUS_TREND_DELTA, FOCUS_WORKPLACE_GAP, MIN_GROUP_SIZE } from "./config";

export type DigCompRef = { ref: string; textCs: string };

type AreaGuide = {
  /** What the gap means for the NIS rollout, in one sentence. */
  whyCs: string;
  /** DigComp competence statements at the target level (Basic first when it is the foundation). */
  targets: DigCompRef[];
  /** Concrete steps for management and trainers. */
  actionsCs: string[];
};

/** DigComp 3.0 Table 3, Intermediate: the level everyday NIS work needs. */
export const TARGET_LEVEL_CS =
  "Cíl pro běžnou práci v novém NIS je úroveň Středně pokročilá: člověk „samostatně zvládá jasně zadané úkoly a řeší jasně vymezené problémy“ (DigComp 3.0, Tabulka 3).";

export const AREA_GUIDE: Record<AreaId, AreaGuide> = {
  1: {
    whyCs:
      "V NIS se denně hledají výsledky, směrnice a dokumentace pacienta. Kdo nenajde platnou verzi, pracuje se starou.",
    targets: [
      {
        ref: "CS1.1.08",
        textCs: "Převádět potřebu informace na účinné vyhledávací dotazy a vhodně zužovat či filtrovat výsledky.",
      },
      {
        ref: "CS1.2.10",
        textCs:
          "Vědět, že výstup AI může být nepřesný, i když vypadá věrohodně, a že za kontrolu jeho kvality odpovídá člověk, který AI používá.",
      },
      { ref: "CS1.3.07", textCs: "Používat jednotné pojmenování souborů a uspořádání složek." },
    ],
    actionsCs: [
      "Krátký nácvik hledání ve směrnicích a v NIS: klíčové slovo a pak filtr (stav, typ dokumentu).",
      "Pracovní pravidlo: shrnutí nebo text od AI vždy ověřit proti zdroji, než se použije u pacienta.",
      "Domluvit na pracovišti jednotnou strukturu a pojmenování sdílených složek.",
    ],
  },
  2: {
    whyCs:
      "Nový systém mění, kudy tečou informace. Špatně zvolený kanál zdržuje a sdílení bez kontroly ohrožuje údaje pacientů.",
    targets: [
      { ref: "CS2.1.08", textCs: "Zvolit vhodný způsob komunikace pro danou situaci a účel." },
      {
        ref: "CS2.2.07",
        textCs: "Uvědomovat si, proč je důležité před sdílením posoudit hodnotu a správnost informace.",
      },
      {
        ref: "CS2.4.08",
        textCs:
          "Kombinovat nástroje pro spolupráci přiměřeně a eticky, včetně spolupráce s AI, podle potřeb úkolu a týmu.",
      },
    ],
    actionsCs: [
      "Domluvit na pracovišti, co se řeší telefonem, co týmovým chatem a co e-mailem, a vyvěsit to u počítačů.",
      "Standard pro online porady o pacientech: přístup jen pro pozvané, bez nahrávání, AI zápis jen se souhlasem účastníků (DigComp 3.0, Box 3).",
      "Sdílené složky nastavovat podle rolí a s platností pro externisty, ne „kdokoli s odkazem“.",
    ],
  },
  3: {
    whyCs:
      "V NIS se píše do strukturovaných formulářů a šablon. Kdo s nimi nepracuje jistě, píše pomaleji a údaje se ztrácejí.",
    targets: [
      { ref: "CS3.2.04", textCs: "Upravovat obsah pomocí základních funkcí úprav a formátování." },
      {
        ref: "CS3.2.06",
        textCs: "Upravit nebo zapracovat obsah tak, aby odpovídal požadovanému formátu, struktuře a adresátovi.",
      },
      {
        ref: "CS3.4.17",
        textCs: "Rozpoznat rutinní úkoly a (zčásti či zcela) je automatizovat pomocí programovacích nástrojů nebo AI.",
      },
    ],
    actionsCs: [
      "Nacvičit přenášení textu mezi dokumenty (kopírovat, vložit na správné místo) a práci s tabulkami na příkladech z vlastního pracoviště.",
      "Pro začínající: 15 minut základních úprav (tučné písmo, vložit text, uložit) s kolegou vedle sebe.",
      "Pro pokročilejší: ukázat, jak rutinu udělá počítač, například pravidla v poště.",
    ],
  },
  4: {
    whyCs:
      "Nemocnice pracuje s citlivými údaji pacientů. Jeden nezamčený počítač nebo jeden podvodný e-mail stačí k úniku dat.",
    targets: [
      {
        ref: "CS4.1.04",
        textCs:
          "Znát a používat základní ochranu zařízení: antivirus, zamykání obrazovky, silná hesla, vícefázové ověření.",
      },
      {
        ref: "CS4.2.14",
        textCs: "Popsat techniky sociálního inženýrství, např. phishing, rozpoznat je a správně na ně reagovat.",
      },
      {
        ref: "CS4.2.09",
        textCs:
          "Uvědomovat si, proč je důležité pečlivě zacházet s osobními údaji svými i druhých, zvláště zranitelných osob a dětí.",
      },
    ],
    actionsCs: [
      "Zamykání obrazovky (Windows + L) jako standard pracoviště, připomenuté u každého sdíleného počítače.",
      "Krátký nácvik poznání podvodného e-mailu a telefonátu „z IT“; útočníci používají i AI, například napodobený hlas (DigComp CS4.1.07 a Glosář: sociální inženýrství). Jasně říct, kam podezřelou zprávu nahlásit.",
      "Před odesláním údajů pacienta zkontrolovat adresáta, kopii a přílohu. Zapojit IT bezpečnost a pověřence pro ochranu osobních údajů.",
    ],
  },
  5: {
    whyCs:
      "Po spuštění NIS přijdou drobné potíže. Kdo si je umí vyřešit nebo ví, kam volat, nezastaví práci celého oddělení.",
    targets: [
      { ref: "CS5.1.03", textCs: "Rozpoznat běžné technické potíže a vyřešit je podle návodu." },
      {
        ref: "CS5.1.06",
        textCs: "Řešit technické potíže různými postupy, s pomocí lidí i s pomocí techniky.",
      },
      {
        ref: "CS5.2.06",
        textCs: "Přizpůsobit nastavení počítače svým potřebám i potřebám kolegů.",
      },
    ],
    actionsCs: [
      "Jednostránkový návod „Když NIS nejde“ u každého počítače: síť, datum a čas, tiskárna, kontakt na helpdesk.",
      "V prvních týdnech po spuštění NIS mít na pracovišti IT mentora z řad kolegů.",
      "Ukázat nastavení přístupnosti (větší písmo, tmavý režim, diktování). Pomáhá všem, nejen starším kolegům.",
    ],
  },
};

/** DigComp 3.0 §2.4.2: the Basic level presumes access, assistance and adapted devices. */
export const PREREQUISITES = {
  ref: "DigComp 3.0, kap. 2.4.2",
  textCs:
    "Základní úroveň předpokládá, že člověk má přístup k počítači, technickou asistenci a podporu při přizpůsobení zařízení. Když se na to zapomene, digitální vyloučení se může prohloubit.",
  actionsCs: [
    "Nabídnout osobní úvod k počítači 1:1 ještě před školením NIS, ne e-learning.",
    "Ověřit, že každý má funkční přístup k počítači a účtu na svém pracovišti.",
    "Nabídnout úpravu zařízení: větší písmo, jiná myš, klidné místo na nácvik.",
  ],
};

/** DigComp 3.0 Table 3, Advanced: "guiding others if and as required". */
export const STRENGTH_NOTE_CS =
  "Lidé na pokročilé úrovni mohou podle DigComp 3.0 vést a podporovat ostatní (Tabulka 3, úroveň Pokročilá). Zapojte je jako IT mentory.";

// NIS relevance breaks ties: safety, information, communication, problems, documents (as in courses.ts).
const AREA_PRIORITY: AreaId[] = [4, 1, 2, 5, 3];

export type Priority = "high" | "medium";

export const PRIORITY_LABEL_CS: Record<Priority, string> = {
  high: "Hlavní priorita",
  medium: "Doporučeno",
};

export type TaskStat = { taskId: string; area: number; level: string; met: number; notYet: number };

export type FocusPoint = {
  area: AreaId;
  nameCs: string;
  priority: Priority;
  pct: number;
  /** Change against the previous round in percentage points, only when it is notable. */
  trend?: { delta: number; beforeName: string };
  workplaces: { name: string; pct: number }[];
  /** The lower-level situation most often not yet solved in this area, if the group is big enough. */
  hardestTask?: { taskId: string; level: string; notYetPct: number; met: number };
  guide: AreaGuide;
  course?: { slug: string; titleCs: string };
};

export type Focus = {
  points: FocusPoint[];
  strengths: { area: AreaId; nameCs: string; pct: number }[];
  /** People who did not pass the Level 0 gate; shown only when there are any. */
  prerequisites: number;
};

const FOUNDATION_LEVELS = new Set(["basic", "intermediate"]);

export function buildFocus(input: {
  needSupportPct: NeedSupport;
  before?: { name: string; needSupportPct: NeedSupport };
  workplaces: WorkplaceSummary[];
  tasks: TaskStat[];
  level0NotPassed: number;
}): Focus {
  const points: FocusPoint[] = [];
  const strengths: Focus["strengths"] = [];

  for (const { id, nameCs } of AREAS) {
    const pct = input.needSupportPct[id];
    if (pct === undefined) continue;
    if (pct < FOCUS_MEDIUM_PCT) {
      strengths.push({ area: id, nameCs, pct });
      continue;
    }
    const prev = input.before?.needSupportPct[id];
    const delta = prev === undefined ? 0 : pct - prev;
    const workplaces = input.workplaces
      .filter((w) => !w.suppressed && w.needSupportPct[id] !== undefined)
      .map((w) => ({ name: w.name, pct: w.needSupportPct[id] as number }))
      .filter((w) => w.pct >= Math.max(FOCUS_HIGH_PCT, pct + FOCUS_WORKPLACE_GAP))
      .sort((a, b) => b.pct - a.pct || a.name.localeCompare(b.name, "cs"))
      .slice(0, 3);
    const hardest = input.tasks
      .filter((t) => t.area === id && FOUNDATION_LEVELS.has(t.level) && t.met >= MIN_GROUP_SIZE && t.notYet > 0)
      .map((t) => ({ taskId: t.taskId, level: t.level, met: t.met, notYetPct: Math.round((t.notYet / t.met) * 100) }))
      .sort((a, b) => b.notYetPct - a.notYetPct || a.taskId.localeCompare(b.taskId))[0];
    const course = COURSES.find((c) => c.area === id);
    points.push({
      area: id,
      nameCs,
      priority: pct >= FOCUS_HIGH_PCT ? "high" : "medium",
      pct,
      trend:
        input.before && Math.abs(delta) >= FOCUS_TREND_DELTA ? { delta, beforeName: input.before.name } : undefined,
      workplaces,
      hardestTask: hardest,
      guide: AREA_GUIDE[id],
      course: course && { slug: course.slug, titleCs: course.titleCs },
    });
  }

  const rank = (p: FocusPoint) => (p.priority === "high" ? 0 : 1);
  points.sort(
    (a, b) => rank(a) - rank(b) || b.pct - a.pct || AREA_PRIORITY.indexOf(a.area) - AREA_PRIORITY.indexOf(b.area),
  );
  strengths.sort((a, b) => a.pct - b.pct);
  return { points, strengths, prerequisites: input.level0NotPassed };
}

/** Per-task counts over a round, each person once. Tasks met by fewer than `min` people are dropped. */
export function summarizeTasks(
  people: { taskId: string; area: number; level: string; outcome: string }[][],
  min = MIN_GROUP_SIZE,
): TaskStat[] {
  const byTask = new Map<string, TaskStat>();
  for (const answers of people) {
    for (const a of answers) {
      const s = byTask.get(a.taskId) ?? { taskId: a.taskId, area: a.area, level: a.level, met: 0, notYet: 0 };
      s.met += 1;
      if (a.outcome !== "pass" && a.outcome !== "ok" && a.outcome !== "correct" && a.outcome !== "partially_correct")
        s.notYet += 1;
      byTask.set(a.taskId, s);
    }
  }
  return [...byTask.values()].filter((s) => s.met >= min);
}
