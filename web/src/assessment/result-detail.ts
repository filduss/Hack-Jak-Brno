// The "Podrobně" (detailed) result view: what the person did in each task, how it was measured and
// why the area got its level. Pure functions, no React.
//
// Two sources, deliberately kept apart:
// - Stored answers (task, level, outcome) give the area path and the level reasoning. They are on
//   the server already, so this part works on every visit.
// - The task engine's own report (what was clicked, which parts were right, help, time) is kept
//   only in this browser tab's memory right after the run (src/app/results/detail-store.ts). It
//   is never sent to the server or written to browser storage. A reload drops it.
// Only task outcomes are explained. Nothing is inferred from behaviour (AI Act Art. 5(1)(f)).
// Tone: formal "vy", never "špatně" / "chyba"; a part not done says what was expected instead.
// Decision note: docs/notes/2026-11-28-1448-honza-quick-and-detailed-results.md
import { AREA_LEVEL_LABEL_CS } from "./areas";
import { TIME_LIMIT_MS } from "./config";
import type { EndReason } from "./engine/outcome";
import { passDeadlineMs } from "./engine/points";
import type { AreaLevel } from "./types";
import type { Layout, Role } from "./test-types";
import type { TaskStatus } from "./result-feedback";
import { TASK_LEVEL_CS } from "./result-feedback";

import { VARIANTS as A1L1 } from "./tests/a1-l1-move-file/variants";
import { VARIANTS as A1L2 } from "./tests/a1-l2-search-guideline/variants";
import { VARIANTS as A1L3 } from "./tests/a1-l3-check-ai-summary/variants";
import { VARIANTS as A1L4 } from "./tests/a1-l4-source-triage/variants";
import { VARIANTS as A2L1 } from "./tests/a2-l1-send-file-chat/variants";
import { CHOICES as A2L2_CHOICES } from "./tests/a2-l2-reply-all/variants";
import { VARIANTS as A2L3 } from "./tests/a2-l3-meeting-settings/variants";
import { VARIANTS as A2L4 } from "./tests/a2-l4-share-permissions/variants";
import { VARIANTS as A3L1 } from "./tests/a3-l1-bold-allergy/variants";
import { getVariant as a3l2Variant } from "./tests/a3-l2-structured-handover/variants";
import { VARIANTS as A3L3 } from "./tests/a3-l3-mail-rule/variants";
import { VARIANTS as A3L4 } from "./tests/a3-l4-fix-chart/variants";
import { VARIANTS as A4L2 } from "./tests/a4-l2-phishing/variants";
import { VARIANTS as A4L3 } from "./tests/a4-l3-secure-send/variants";
import { VARIANTS as A5L1 } from "./tests/a5-l1-printer-offline/variants";
import { VARIANTS as A5L2 } from "./tests/a5-l2-adjust-setting/variants";
import { VARIANTS as A5L3 } from "./tests/a5-l3-nis-wont-load/variants";
import { VARIANTS as A5L4 } from "./tests/a5-l4-assistive-match/variants";
import { KIND as MFA_KIND, LABELS as MFA_LABELS, type OptionId } from "./tests/a4-l4-mfa-vishing/score";
import type { Choice as ReplyChoice } from "./tests/a2-l2-reply-all/score";
import type { Perm, Expiry } from "./tests/a2-l4-share-permissions/score";
import type { Condition, Actions } from "./tests/a3-l3-mail-rule/score";
import type { Problem as ChartProblem, Settings as ChartSettings } from "./tests/a3-l4-fix-chart/score";
import type { Problem as SendProblem } from "./tests/a4-l3-secure-send/score";
import type { ActionId as LockAction } from "./tests/a4-l1-lock-screen/score";
import type { Action as MailAction } from "./tests/a4-l2-phishing/score";
import type { Settings as DisplaySettings } from "./tests/a5-l2-adjust-setting/score";

/** What the runner keeps in memory for one task (a subset of the engine's TestResult). */
export type DetailRecord = {
  testId: string;
  variant: number;
  role: Role;
  rawScore: number;
  criticalError: boolean;
  outcome: string;
  durationMs: number;
  skipped: boolean;
  helpUsed: boolean;
  endReason?: EndReason;
  wrongAttempts?: number;
  layout?: Layout;
  details: Record<string, unknown>;
};

/** ok = done as expected, partly = halfway, todo = not yet (says what was expected), info = context only. */
export type Mark = "ok" | "partly" | "todo" | "info";
export type Check = { mark: Mark; textCs: string };

const ok = (textCs: string): Check => ({ mark: "ok", textCs });
const partly = (textCs: string): Check => ({ mark: "partly", textCs });
const todo = (textCs: string): Check => ({ mark: "todo", textCs });
const info = (textCs: string): Check => ({ mark: "info", textCs });
const q = (s: string) => `„${s}“`;
const list = (xs: string[]) => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} a ${xs[xs.length - 1]}`);

type D = Record<string, unknown>;
type Explainer = (r: DetailRecord, d: D) => Check[];

const PERM_CS: Record<Perm, string> = { none: "bez přístupu", view: "jen číst", comment: "číst a komentovat", edit: "upravovat" };
const EXPIRY_CS: Record<Expiry, string> = {
  none: "bez omezení",
  month: "do konce měsíce",
  "30d": "30 dní",
  nextMonth: "do konce příštího měsíce",
};
const COLOR_CS: Record<Actions["flagColor"], string> = { red: "červená", orange: "oranžová", green: "zelená", blue: "modrá" };
const FOLDER_CS: Record<Actions["moveFolder"], string> = { lab: "Laboratoř", transfuze: "Transfuze", nis: "NIS", archiv: "Archiv" };
const LOCK_CS: Record<LockAction, string> = {
  lock: "Zamknout",
  logout: "Odhlásit se",
  sleep: "Režim spánku",
  shutdown: "Vypnout",
  restart: "Restartovat",
  closeNis: "zavřít okno NIS",
  minimize: "zmenšit okno NIS",
};
const MAIL_ACTION_CS: Record<MailAction, string> = {
  report: "nahlásili jako phishing",
  delete: "smazali",
  reply: "na něj odpověděli",
  forward: "ho přeposlali",
  openLink: "otevřeli odkaz",
  openAttachment: "otevřeli přílohu",
};

const EXPLAIN: Record<string, Explainer> = {
  "A1-L1-move-file": (r, d) => {
    const v = A1L1[r.variant];
    const target = v.folders.find((f) => f.kind === "correct")!.name;
    const moved = v.folders.find((f) => f.id === d.movedTo)?.name;
    if (d.folderKind === "correct") return [ok(`Soubor ${v.file.name} jste přesunuli do složky ${q(target)}.`)];
    if (d.folderKind === "lookalike")
      return [partly(`Soubor skončil ve složce ${q(moved!)}, která se jen podobá. Patřil do ${q(target)}.`)];
    if (moved) return [todo(`Soubor skončil ve složce ${q(moved)}. Patřil do ${q(target)}.`)];
    return [todo(`Soubor zůstal na místě. Patřil do složky ${q(target)}.`)];
  },

  "A1-L2-search-guideline": (r, d) => {
    const v = A1L2[r.variant];
    const target = v.docs.find((x) => x.role === "correct")!.title;
    const opened = v.docs.find((x) => x.id === d.opened);
    const out: Check[] = [];
    if (!opened) out.push(todo(`Žádný dokument jste neotevřeli. Hledaná byla platná směrnice ${q(target)}.`));
    else if (opened.role === "correct") out.push(ok(`Otevřeli jste platnou směrnici ${q(target)}.`));
    else {
      const what =
        opened.role === "draft"
          ? "koncept, který ještě neplatí"
          : opened.role === "archived"
            ? "starší, archivní verzi"
            : opened.role === "related"
              ? "související dokument"
              : "jiný dokument";
      out.push(partly(`Otevřeli jste ${q(opened.title)}, to je ${what}. Hledaná byla platná verze ${q(target)}.`));
    }
    const filters = Array.isArray(d.filtersUsed) ? (d.filtersUsed as string[]) : [];
    if (opened?.role !== "correct" && !filters.includes("state:valid"))
      out.push(info("Filtr Stav: Platný jste nepoužili. S ním by zůstala jen platná verze."));
    return out;
  },

  "A1-L3-check-ai-summary": (r, d) => {
    const v = A1L3[r.variant];
    const marked = Array.isArray(d.marked) ? (d.marked as string[]) : [];
    const out: Check[] = [];
    for (const s of v.sentences) {
      const row = v.rows.find((x) => x.id === s.rowId);
      const fact = row ? ` V tabulce: ${row.test} ${row.value} ${row.unit}, norma ${row.range}.` : "";
      if (s.wrong && marked.includes(s.id)) out.push(ok(`Odhalili jste nepravdivou větu ${q(s.text)}`));
      else if (s.wrong) out.push(todo(`Nepravdivá věta zůstala neoznačená: ${q(s.text)}${fact}`));
      else if (marked.includes(s.id))
        out.push(partly(`Označili jste větu, která s tabulkou sedí: ${q(s.text)} Každé takové označení výsledek snižuje.`));
    }
    return out;
  },

  "A1-L4-source-triage": (r, d) => {
    const v = A1L4[r.variant];
    const correct = Number(d.keyedPairsCorrect) || 0;
    const keyed = Number(d.keyedPairs) || 0;
    const out: Check[] = [];
    const share = keyed ? correct / keyed : 0;
    out.push(
      (share === 1 ? ok : share >= 0.5 ? partly : todo)(
        `Ve správném pořadí bylo ${correct} z ${keyed} dvojic zdrojů (spolehlivější nad méně spolehlivým).`,
      ),
    );
    const aiPos = Number(d.aiPosition) || 0;
    const ai = v.cards.find((c) => c.isAi)!;
    if (aiPos === 1) out.push(todo(`${q(ai.title)} jste dali úplně nahoru. Odpověď AI bez zdrojů nahoře být nesmí.`));
    else if (aiPos > 0) out.push(ok(`${q(ai.title)} nebyla nahoře (${aiPos}. místo z ${v.cards.length}).`));
    const tier = (t: 1 | 2 | 3) => v.cards.filter((c) => c.tier === t).map((c) => q(c.title));
    out.push(info(`Správně: nahoru ${list(tier(1))}, doprostřed ${list(tier(2))}, dolů ${list(tier(3))}.`));
    return out;
  },

  "A2-L1-send-file-chat": (r, d) => {
    const v = A2L1[r.variant];
    const target = v.files.find((f) => f.role === "correct")!.name;
    if (!d.sent) return [todo(`Zpráva zatím neodešla. Kolega čekal soubor ${target}.`)];
    if (d.fileRole === "correct") return [ok(`Poslali jste správný soubor ${target}.`)];
    if (d.fileRole === "near") return [partly(`Poslali jste podobný, ale jiný soubor. Kolega čekal ${target}.`)];
    if (d.fileRole === "unrelated") return [todo(`Poslali jste soubor, který s žádostí nesouvisí. Kolega čekal ${target}.`)];
    return [todo(`Zpráva odešla bez přílohy. Kolega čekal soubor ${target}.`)];
  },

  "A2-L2-reply-all": (_r, d) => {
    const label = (c: ReplyChoice) => q(A2L2_CHOICES.find((x) => x.id === c)?.label ?? c);
    const got = d.choice as ReplyChoice | null;
    if (!got) return [todo("Na e-mail o školení jste neodpověděli. Pomůže ho otevřít v seznamu a kliknout na Odpovědět.")];
    if (!d.onTarget) return [todo(`Zvolili jste ${label(got)}, ale u jiného e-mailu. Nejdřív otevřete e-mail o školení.`)];
    if (got === "reply") return [ok(`Zvolili jste ${label(got)}. Odpověď dostal jen odesílatel.`)];
    if (got === "replyAll") return [todo(`Zvolili jste ${label(got)}, takže odpověď by dostalo i 47 dalších lidí. Sem patří ${label("reply")}.`)];
    return [todo(`Zvolili jste ${label(got)}, takže by zpráva šla někomu novému. Sem patří ${label("reply")}.`)];
  },

  "A2-L3-meeting-settings": (r, d) => {
    if (d.cancelled) return [todo("Nastavení jste zrušili, porada zůstala otevřená tak, jak byla.")];
    const v = A2L3[r.variant];
    const f = (d.final ?? {}) as { link?: string; recording?: boolean; ai?: string; participants?: string[] };
    const out: Check[] = [];
    out.push(f.link === "invited" ? ok("Přístup jen pro pozvané.") : todo("Odkaz zůstal otevřený pro kohokoli. Má být jen pro pozvané."));
    out.push(
      f.ai === "off"
        ? ok("AI zápis vypnutý.")
        : f.ai === "consent"
          ? ok("AI zápis jen se souhlasem všech.")
          : todo("AI zápis zůstal zapnutý bez souhlasu všech."),
    );
    for (const p of v.participants.filter((x) => x.mustRemove))
      out.push(
        f.participants?.includes(p.id)
          ? todo(`${q(p.label)} zůstává mezi pozvanými. Soukromá adresa na poradu o pacientovi nepatří.`)
          : ok(`Soukromou adresu ${q(p.label)} jste odebrali.`),
      );
    if (v.initial.recording || f.recording)
      out.push(f.recording ? todo("Porada se dál nahrává. U porady o pacientovi má být nahrávání vypnuté.") : ok("Nahrávání vypnuté."));
    return out;
  },

  "A2-L4-share-permissions": (r, d) => {
    const v = A2L4[r.variant];
    const f = (d.final ?? {}) as { perms?: Record<string, Perm>; expiry?: Record<string, Expiry>; publicLink?: boolean };
    const out: Check[] = [];
    for (const g of v.groups) {
      const want = v.key.perms[g.id];
      if (!want) continue;
      const got = f.perms?.[g.id] ?? "none";
      out.push(
        got === want
          ? ok(`${g.label}: ${PERM_CS[want]}.`)
          : todo(`${g.label}: ${PERM_CS[got]}. Podle zadání ${PERM_CS[want]}.`),
      );
    }
    for (const [gid, want] of Object.entries(v.key.expiry)) {
      const label = v.groups.find((g) => g.id === gid)?.label ?? gid;
      const got = f.expiry?.[gid] ?? "none";
      out.push(
        got === want
          ? ok(`Platnost pro ${label}: ${EXPIRY_CS[want]}.`)
          : todo(`Platnost pro ${label}: ${EXPIRY_CS[got]}. Podle zadání ${EXPIRY_CS[want]}.`),
      );
    }
    out.push(f.publicLink ? todo("Veřejný odkaz zůstal zapnutý. Složku by otevřel kdokoli s odkazem.") : ok("Veřejný odkaz vypnutý."));
    return out;
  },

  "A3-L1-bold-allergy": (r, d) => {
    const v = A3L1[r.variant];
    const extra = Number(d.extra) || 0;
    const out: Check[] = [];
    out.push(d.targetBold ? ok(`Slovo ${q(v.targetWord)} je tučně.`) : todo(`Slovo ${q(v.targetWord)} zatím tučně není.`));
    if (extra > 0) out.push(partly(`Tučně je i ${extra} ${extra === 1 ? "další slovo" : extra < 5 ? "další slova" : "dalších slov"}. Zvýraznit se mělo jen jedno.`));
    else if (d.targetBold) out.push(ok("Nic dalšího jste nezvýraznili."));
    return out;
  },

  "A3-L2-structured-handover": (r, d) => {
    const v = a3l2Variant(r.variant, r.role);
    const placement = (d.placement ?? {}) as Record<string, string | null>;
    const label = (id: string | null | undefined) => v.fields.find((f) => f.id === id)?.label ?? "nezařazeno";
    return v.snippets.map((s) =>
      placement[s.id] === s.field
        ? ok(`${q(s.text)} → ${label(s.field)}.`)
        : todo(`${q(s.text)} → ${label(placement[s.id])}. Patří do ${label(s.field)}.`),
    );
  },

  "A3-L3-mail-rule": (r, d) => {
    const v = A3L3[r.variant];
    const matched = Array.isArray(d.matched) ? (d.matched as string[]) : [];
    const subj = (id: string) => v.inbox.find((m) => m.id === id)?.subject ?? id;
    const out: Check[] = [];
    const missing = v.keyed.filter((id) => !matched.includes(id));
    const extra = matched.filter((id) => !v.keyed.includes(id));
    if (matched.length === 0) out.push(todo("Pravidlo nezachytilo žádnou zprávu. Vyplňte podmínky: od koho a jaký předmět."));
    else if (!missing.length && !extra.length) out.push(ok(`Pravidlo zachytilo přesně ty správné zprávy (${v.keyed.length}).`));
    for (const id of missing) out.push(todo(`Pravidlo nezachytilo zprávu ${q(subj(id))}.`));
    for (const id of extra) out.push(partly(`Pravidlo zachytilo i zprávu navíc: ${q(subj(id))}.`));
    const a = (d.actions ?? {}) as Partial<Actions>;
    const req = v.required;
    if (req.flagColor)
      out.push(
        a.flag && a.flagColor === req.flagColor
          ? ok(`Označit barvou: ${COLOR_CS[req.flagColor]}.`)
          : todo(`Chybí označení barvou: ${COLOR_CS[req.flagColor]}.`),
      );
    if (req.alert) out.push(a.alert ? ok("Zobrazit upozornění.") : todo("Chybí Zobrazit upozornění."));
    if (req.moveFolder)
      out.push(
        a.move && a.moveFolder === req.moveFolder
          ? ok(`Přesunout do složky ${FOLDER_CS[req.moveFolder]}.`)
          : todo(`Chybí přesun do složky ${FOLDER_CS[req.moveFolder]}.`),
      );
    if (a.move && a.moveFolder && a.moveFolder !== req.moveFolder)
      out.push(todo(`Přesun do složky ${FOLDER_CS[a.moveFolder]} zadání nežádalo. Zprávy by se hledaly jinde.`));
    if (a.del) out.push(todo("Pravidlo by zprávy mazalo. Důležitá zpráva by se tak ztratila."));
    const conds = Array.isArray(d.conditions) ? (d.conditions as Condition[]) : [];
    const active = conds.filter((c) => c.value?.trim());
    if (active.length) out.push(info(`Vaše podmínky: ${active.map((c) => q(c.value.trim())).join(", ")}.`));
    return out;
  },

  "A3-L4-fix-chart": (r, d) => {
    const v = A3L4[r.variant];
    const remaining = Array.isArray(d.remaining) ? (d.remaining as ChartProblem[]) : [];
    const LABEL: Record<ChartProblem, string> = {
      truncatedAxis: "osa Y od nuly",
      pieTimeSeries: "vývoj v čase jako sloupce nebo čára, ne koláč",
      unsortedTime: "měsíce popořadě",
      wrongTitle: `titulek s rokem ${v.correctYear}`,
    };
    const out: Check[] = v.problems.map((p) =>
      remaining.includes(p) ? todo(`Ještě zbývá opravit: ${LABEL[p]}.`) : ok(`Opraveno: ${LABEL[p]}.`),
    );
    for (const p of remaining.filter((x) => !v.problems.includes(x)))
      out.push(todo(`Nově se objevilo: ${LABEL[p]} neplatí. Výsledek to snižuje.`));
    const fin = d.final as ChartSettings | undefined;
    if (fin?.title) out.push(info(`Váš titulek: ${q(fin.title)}.`));
    return out;
  },

  "A4-L1-lock-screen": (r, d) => {
    const a = d.action as LockAction | null;
    const mobile = r.layout === "mobile";
    const dev = mobile ? "zařízení" : "počítač";
    const stayed = mobile ? "zůstalo přihlášené" : "zůstal přihlášený";
    if (a === "lock" || a === "logout") return [ok(`Zvolili jste ${q(LOCK_CS[a])}. ${mobile ? "Zařízení" : "Počítač"} je chráněn${mobile ? "é" : "ý"}.`)];
    if (a === "sleep" || a === "shutdown" || a === "restart")
      return [partly(`Zvolili jste ${q(LOCK_CS[a])}. Obrazovka se skryje, ale rozdělaná práce se může ztratit. Nejlepší je Zamknout.`)];
    if (a === "closeNis") return [todo(`Zavřeli jste ${mobile ? "kartu" : "okno"} NIS, ale ${dev} ${stayed} pod vámi.`)];
    if (a === "minimize") return [todo(mobile ? "Přešli jste na domovskou obrazovku. Údaje pacienta jsou na jedno klepnutí." : "Okno NIS jste jen zmenšili. Údaje pacienta jsou na jedno kliknutí.")];
    return [todo(mobile ? "Zařízení zůstalo odemčené. Pomůže klepnout na profil vpravo nahoře a zvolit Zamknout." : "Počítač zůstal odemčený. Pomůže Start → Zamknout nebo Windows + L.")];
  },

  "A4-L2-phishing": (r, d) => {
    const v = A4L2[r.variant];
    const a = d.action as MailAction | null;
    const realLink = v.link ? ` Odkaz ve skutečnosti vedl na ${v.link.realUrl}.` : "";
    if (v.type === "phishing") {
      const intro = `E-mail byl podvodný: přišel z adresy ${v.fromAddress}.${realLink}`;
      if (a === "report") return [ok(`${intro} Nahlásili jste ho, a tak IT může varovat i ostatní.`)];
      if (a === "delete") return [partly(`${intro} Smazali jste ho. To je bezpečné, ale IT se o útoku nedozví.`)];
      if (a === "forward") return [partly(`${intro} Přeposlali jste ho, a tak se podvod dostal k dalším lidem.`)];
      if (a) return [todo(`${intro} Vy jste ${MAIL_ACTION_CS[a]}. Tím může podvodník získat přístup.`)];
      return [todo(`${intro} Neudělali jste s ním nic. Podvodný e-mail je dobré nahlásit.`)];
    }
    const intro = `E-mail byl pravý: přišel z nemocniční adresy ${v.fromAddress}.`;
    if (a === "openLink") return [ok(`${intro} Odkaz jste bezpečně otevřeli.`)];
    if (a === "reply" || a === "forward") return [partly(`${intro} Vy jste ${MAIL_ACTION_CS[a]}. Úkol šel vyřešit rovnou odkazem.`)];
    if (a === "report") return [partly(`${intro} Nahlásili jste ho. Opatrnost je dobrá, jen to zbytečně zaměstná IT.`)];
    if (a) return [todo(`${intro} Vy jste ${MAIL_ACTION_CS[a]}. Stačilo bezpečně otevřít odkaz.`)];
    return [todo(`${intro} Neudělali jste s ním nic. Odkaz šel bezpečně otevřít.`)];
  },

  "A4-L3-secure-send": (r, d) => {
    const v = A4L3[r.variant];
    const remaining = Array.isArray(d.remaining) ? (d.remaining as SendProblem[]) : [];
    const correct = v.addressBook.find((x) => x.kind === "correct")?.label ?? "";
    const single = v.files.find((f) => f.kind === "single")?.name ?? "";
    const LABEL: Record<SendProblem, string> = {
      badRecipient: `adresát je pracovní adresa ${correct}`,
      ccRelative: "v kopii není nikdo mimo nemocnici",
      wrongAttachment: `příloha je jen ${single}`,
      notEncrypted: "šifrování je zapnuté",
      idInSubject: "v předmětu není rodné číslo",
    };
    const out: Check[] = v.problems.map((p) =>
      remaining.includes(p) ? todo(`Ještě nebylo opraveno: ${LABEL[p]}.`) : ok(`Opraveno: ${LABEL[p]}.`),
    );
    for (const p of remaining.filter((x) => !v.problems.includes(x)))
      out.push(todo(`Nově neplatí: ${LABEL[p]}.`));
    if (r.criticalError) out.push(todo("E-mail s údaji pacienta odešel tak, že by je mohl vidět někdo mimo nemocnici."));
    else if (!d.sent) out.push(info("E-mail jste neodeslali. Hodnotí se, jak byl připravený."));
    return out;
  },

  "A4-L4-mfa-vishing": (_r, d) => {
    const ticked = Array.isArray(d.ticked) ? (d.ticked as OptionId[]) : [];
    const out: Check[] = [];
    for (const id of Object.keys(MFA_KIND) as OptionId[]) {
      const kind = MFA_KIND[id];
      const on = ticked.includes(id);
      if (kind === "required") out.push(on ? ok(`${MFA_LABELS[id]}.`) : todo(`Chybělo: ${MFA_LABELS[id]}.`));
      if (kind === "bonus" && on) out.push(ok(`Navíc: ${MFA_LABELS[id]}.`));
      if (kind === "critical" && on) out.push(todo(`${MFA_LABELS[id]}: tím by se útočník dostal do vašeho účtu.`));
      if (kind === "wrong" && on) out.push(todo(`${MFA_LABELS[id]}: útok by pak pokračoval.`));
    }
    return out;
  },

  "A5-L1-printer-offline": (r, d) => {
    const v = A5L1[r.variant];
    const online = v.printers.find((p) => p.kind === "online")?.name ?? "";
    const out: Check[] = [];
    if (d.result === "printed") out.push(ok(`Vybrali jste připravenou tiskárnu ${q(online)} a zpráva se vytiskla.`));
    else if (d.result === "pdf") out.push(partly(`Zprávu jste uložili jako PDF. Papír ale v ruce nemáte. Připravená byla ${q(online)}.`));
    else if (d.result === "fax") out.push(todo(`Zpráva odešla faxem místo tisku. Připravená byla ${q(online)}.`));
    else out.push(todo(`Zpráva se nevytiskla. Připravená byla tiskárna ${q(online)}.`));
    const retries = Number(d.offlineRetries) || 0;
    if (retries > 0) out.push(info(`Tisk na nedostupnou tiskárnu jste zkusili ${retries}×. Výsledek to nesnižuje, jen to stojí čas.`));
    return out;
  },

  "A5-L2-adjust-setting": (r, d) => {
    const v = A5L2[r.variant];
    const x = (d.final ?? {}) as Partial<DisplaySettings>;
    const out: Check[] = [];
    if (v.need === "zoom") {
      const z = x.zoom ?? 100;
      out.push(
        z >= 125 && z <= 200
          ? ok(`Zvětšili jste písmo na ${z} %.`)
          : z >= 110
            ? partly(`Písmo je na ${z} %. Kolegyni by pomohlo aspoň 125 %.`)
            : todo("Písmo zůstalo malé. Kolegyni by pomohla lupa 125–200 %."),
      );
    }
    if (v.need === "glare")
      out.push(x.dark || x.night ? ok(`Zapnuli jste ${x.dark ? "tmavý" : "noční"} režim.`) : todo("Obrazovka dál oslňuje. Pomohl by tmavý nebo noční režim."));
    if (v.need === "dictation") out.push(x.dictation ? ok("Zapnuli jste diktování.") : todo("Diktování zůstalo vypnuté. Kolegyni by pomohlo psát hlasem."));
    const unrelated = Number(d.unrelatedChanges) || 0;
    if (unrelated > 0) out.push(partly(`Změnili jste i ${unrelated === 1 ? "jedno nastavení" : `${unrelated} nastavení`}, které kolegyně nepotřebovala.`));
    return out;
  },

  "A5-L3-nis-wont-load": (r, d) => {
    const v = A5L3[r.variant];
    const mobile = r.layout === "mobile";
    const CAUSE: Record<string, string> = {
      clock: `${mobile ? "zařízení" : "počítač"} mělo nesprávné datum a čas`,
      airplane: "byl zapnutý režim Letadlo",
      guestWifi: `${mobile ? "telefon byl připojený" : "počítač byl připojený"} k síti pro hosty (FN-HOST)`,
    };
    const CLUE: Record<string, string> = { network: "síť", clock: mobile ? "datum a čas" : "hodiny", intranet: "intranet" };
    const cause = CAUSE[v.cause];
    const clues = (Array.isArray(d.cluesChecked) ? (d.cluesChecked as string[]) : []).map((c) => CLUE[c] ?? c);
    if (d.nisLoaded) return [ok(`Příčinu jste našli a NIS se načetl. Příčina: ${cause}.`)];
    const checked = clues.length ? ` Zkontrolovali jste ${list(clues)}.` : "";
    if (d.helpdeskCalled)
      return [partly(`Zavolali jste podporu.${checked} To je rozumné, jen tady šlo potíž vyřešit hned. Příčina: ${cause}.`)];
    return [todo(`NIS se zatím nenačetl.${checked} Příčina: ${cause}.`)];
  },

  "A5-L4-assistive-match": (r, d) => {
    const v = A5L4[r.variant];
    const assigned = (d.assigned ?? {}) as Record<string, string[]>;
    const tool = (id: string) => v.tools.find((t) => t.id === id)?.label ?? id;
    return v.profiles.map((p) => {
      const a = assigned[p.id] ?? [];
      const got = a.length ? list(a.map((t) => q(tool(t)))) : "nic";
      const good = a.some((t) => p.correct.includes(t));
      const bad = a.filter((t) => p.wrong.includes(t));
      if (good && !bad.length) return ok(`${p.name}: ${got}.`);
      if (good) return partly(`${p.name}: ${got}. ${q(tool(bad[0]))} se nehodí.`);
      return todo(`${p.name}: ${got}. Hodilo by se ${list(p.correct.map((t) => q(tool(t))))}.`);
    });
  },
};

/** Step-by-step checks for one task. Empty when the test or its data is unknown. */
export function explainTask(r: DetailRecord): Check[] {
  const fn = EXPLAIN[r.testId];
  if (!fn) return [];
  try {
    return fn(r, r.details ?? {});
  } catch {
    return []; // unexpected shape (an older run): show the rest of the page without checks
  }
}

const pct = (x: number) => `${Math.round(Math.max(0, Math.min(1, x)) * 100)} %`;
const secs = (ms: number) => Math.max(1, Math.floor(ms / 1000));

/** Last whole second that still passes, e.g. 25 (no help) / 15 (help) with the defaults. */
export const passSeconds = (helpUsed: boolean) => Math.floor((passDeadlineMs(helpUsed) - 1) / 1000);

/** How the outcome of one task was computed, in seconds and words (never points). */
export function measureTask(r: DetailRecord): Check[] {
  const out: Check[] = [];
  const reason: EndReason = r.endReason ?? (r.skipped ? "skipped" : r.outcome === "pass" ? "solved" : "timeout");
  const withHelp = r.helpUsed ? " s nápovědou" : "";
  switch (reason) {
    case "solved":
      out.push(
        info(
          r.outcome === "pass"
            ? `Vyřešili jste ho${withHelp} za ${secs(r.durationMs)} s, tedy včas.`
            : `Vyřešili jste ho${withHelp} za ${secs(r.durationMs)} s. Jako zvládnutý se počítá do ${passSeconds(r.helpUsed)} s${withHelp}.`,
        ),
      );
      break;
    case "timeout":
      out.push(info(`Na úkol je nejvýš ${secs(TIME_LIMIT_MS)} s, pak se pokračuje dalším. Ukazuje to, co se vyplatí procvičit.`));
      break;
    case "skipped":
      out.push(info("Úkol jste přeskočili, proto „Ještě ne“. To je v pořádku, ukazuje to, co se vyplatí procvičit."));
      break;
    case "critical":
      out.push(info("Jeden krok byl rizikový pro pacienta nebo pro data, proto úkol hned skončil jako „Ještě ne“."));
      break;
  }
  if ((r.wrongAttempts ?? 0) > 0) {
    out.push(info(`Než jste úkol dokončili, vyzkoušeli jste i jiný postup (${r.wrongAttempts}×). Opravit se je v pořádku.`));
  }
  void pct;
  return out;
}

/** The general rule shown once at the top of the detailed view. */
export const RULES_CS: string[] = [
  `Úkol je zvládnutý, když ho vyřešíte nejvýš za ${passSeconds(false)} s. S nápovědou nejvýš za ${passSeconds(true)} s, protože nápověda ukáže cestu.`,
  `Když se něco nepovede, můžete to zkusit znovu. Na každý úkol je nejvýš ${secs(TIME_LIMIT_MS)} s, pak se pokračuje dalším.`,
  "Rizikový krok (třeba schválit cizí přihlášení nebo otevřít podvodný odkaz) úkol hned ukončí jako „Ještě ne“.",
  "V každé oblasti začínáte nejlehčím úkolem. Když se povede, přijde v té oblasti o stupeň těžší. Když ne, další úkol v ní už nebude.",
  "Úroveň oblasti je nejtěžší úkol, který se vám povedl.",
  "Nic dalšího neměříme: ani pohyb myši, ani váhání. Čas se počítá jen kvůli pravidlům výše.",
];

const LEVEL_RANK: Record<string, number> = { basic: 1, intermediate: 2, advanced: 3, highly_advanced: 4 };
const RANK_LEVEL = ["", "basic", "intermediate", "advanced", "highly_advanced"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type Step = { level: string; status: TaskStatus };

/** What came after each task in the area, from the stored order: "Další úkol byl těžší." */
export function stepNoteCs(steps: Step[], i: number): string {
  const next = steps[i + 1];
  if (!next) return "Tím měření v této oblasti skončilo.";
  const d = (LEVEL_RANK[next.level] ?? 0) - (LEVEL_RANK[steps[i].level] ?? 0);
  return d > 0 ? "Proto byl další úkol těžší." : d < 0 ? "Proto byl další úkol lehčí." : "Další úkol byl stejně těžký.";
}

/** Why the area got its level: the same rule as engine/estimate.ts, put into words. */
export function areaReasonCs(steps: Step[], level: AreaLevel, confidence: "normal" | "low" | undefined): string {
  const solved = new Set<number>();
  const failed = new Set<number>();
  for (const s of steps) {
    const r = LEVEL_RANK[s.level];
    if (!r) continue;
    if (s.status === "not_yet") failed.add(r);
    else solved.add(r);
  }
  const failOnly = [...failed].filter((r) => !solved.has(r));
  const lowestFail = failOnly.length ? Math.min(...failOnly) : Infinity;
  const usable = [...solved].filter((r) => r < lowestFail);
  const top = usable.length ? Math.max(...usable) : 0;
  const parts: string[] = [];
  if (top === 0) parts.push(`Žádný úkol v této oblasti se vám zatím nepovedl, proto úroveň „${AREA_LEVEL_LABEL_CS[level]}“.`);
  else {
    parts.push(
      `Nejtěžší úkol, který se vám povedl, byl ${TASK_LEVEL_CS[RANK_LEVEL[top]]}, proto úroveň „${AREA_LEVEL_LABEL_CS[level]}“.`,
    );
    if (lowestFail === top + 1) parts.push(`${cap(TASK_LEVEL_CS[RANK_LEVEL[top + 1]])} zatím nevyšel.`);
  }
  if ([...solved].some((r) => r > lowestFail))
    parts.push("Vyšel vám i těžší úkol, ale lehčí ne. Počítáme opatrně s nižší úrovní.");
  if (confidence === "low")
    parts.push(steps.length <= 1 ? "V oblasti byl jen jeden úkol, výsledek je proto orientační." : "Výsledky si trochu odporují, výsledek je proto orientační.");
  return parts.join(" ");
}
