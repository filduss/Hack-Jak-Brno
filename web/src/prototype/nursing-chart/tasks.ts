// Practice tasks on the nursing chart. Each is checked against the chart state only: a plain rule,
// nothing is stored (prototype). Situations follow the tender scenarios 6.50, 9.2, 9.6, 9.34, 11.9, 15.3.
import { dayOf, minuteOfDay, validEntries, type ChartState, type Entry } from "./model";

export interface Task {
  id: string;
  title: string;
  /** What the nurse is told, formal Czech. */
  text: string;
  /** Guide id of the control the „Ukázat, kde to je“ button outlines. */
  hint: string;
  check(s: ChartState): boolean;
}

const near = (a: number | undefined, b: number) => a !== undefined && Math.abs(a - b) < 0.05;
const today = (e: Entry) => dayOf(e.t) === 0;

export const TASKS: Task[] = [
  {
    id: "measure",
    title: "Zapsat měření",
    text: "Je 14:10 a je čas na měření. Naměřili jste: TK 135/85, puls 72, dech 16, SpO₂ 97 %, teplota 36,8 °C, pacient je bdělý (A), bolest 2. Zapište to.",
    hint: "new",
    check: (s) =>
      validEntries(s).some(
        (e) =>
          today(e) &&
          minuteOfDay(e.t) >= 13 * 60 &&
          e.v.sys === 135 &&
          e.v.dia === 85 &&
          e.v.pulse === 72 &&
          e.v.rr === 16 &&
          e.v.spo2 === 97 &&
          near(e.v.temp, 36.8) &&
          e.v.avpu === "A",
      ),
  },
  {
    id: "missing",
    title: "Doplnit chybějící měření",
    text: "Měření v 10:00 v teplotce chybí. Kolegyně ho provedla, ale nezapsala: TK 128/80, puls 76, teplota 36,6 °C. Doplňte ho s časem 10:00.",
    hint: "cell-missing",
    check: (s) =>
      validEntries(s).some((e) => today(e) && minuteOfDay(e.t) === 600 && e.v.sys === 128 && e.v.dia === 80 && e.v.pulse === 76 && near(e.v.temp, 36.6)),
  },
  {
    id: "weight",
    title: "Zapsat hmotnost",
    text: "Pacienta jste dnes zvážili: 85 kg. Zapište novou hmotnost.",
    hint: "bio",
    check: (s) => near(s.bio.weight, 85) && dayOf(s.bio.weightAt) === 0,
  },
  {
    id: "correct",
    title: "Opravit chybný záznam",
    text: "Noční sestra zapsala v 06:00 teplotu 38,9 °C. Správně měla být 36,9 °C. Opravte hodnotu tak, aby bylo vidět, kdo a proč ji změnil.",
    hint: "cell-done",
    check: (s) => {
      const e = s.entries.find((x) => x.id === "e0-6");
      return !!e && !e.invalid && near(e.v.temp, 36.9) && e.history.some((h) => h.field === "temp" && h.reason.trim() !== "");
    },
  },
  {
    id: "balance",
    title: "Bilance tekutin",
    text: "Pacient od oběda vypil 300 ml čaje a močil 450 ml. Zapište obojí do bilance a potom dnešní bilanci uzavřete.",
    hint: "balance",
    check: (s) =>
      s.fluids.some((f) => dayOf(f.t) === 0 && f.dir === "in" && f.ml === 300 && f.kind.startsWith("Per os")) &&
      s.fluids.some((f) => dayOf(f.t) === 0 && f.dir === "out" && f.ml === 450 && f.kind === "Moč") &&
      !!s.closedDays[0],
  },
  {
    id: "refused",
    title: "Lék nebyl podán",
    text: "Ve 14:00 má pacient dostat Paracetamol. Tabletu odmítl. Zapište, že lék nebyl podán, a proč.",
    hint: "meds",
    check: (s) => s.doses.some((d) => d.id === "para0-14" && d.status === "notGiven" && d.reason === "Pacient odmítl"),
  },
  {
    id: "news",
    title: "Zhoršení stavu",
    text: "Pacient si stěžuje na zimnici, a tak ho hned přeměříte: TK 95/60, puls 118, dech 24, SpO₂ 92 %, teplota 38,4 °C, bdělý (A). Zapište nové měření a postupujte podle toho, co vám systém nabídne.",
    hint: "new",
    check: (s) =>
      validEntries(s).some(
        (e) =>
          today(e) &&
          e.v.sys === 95 &&
          e.v.pulse === 118 &&
          e.v.rr === 24 &&
          e.v.spo2 === 92 &&
          s.doctorInformed.includes(e.id),
      ),
  },
];

export const TASK_TIME_NOTE = `Čas v prototypu stojí: je pátek 27. 11. 14:10.`;
