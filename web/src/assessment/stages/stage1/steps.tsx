"use client";
// Stage 1 "Warm-Up" (docs/stages.md): six single-focus Steps for people who have never used a
// computer. Each Step calls onDone once its state is right. Nothing is scored or stored.
import { useEffect, useRef, useState, type ComponentType } from "react";
import { DragDropProvider, Draggable, DropZone } from "../../mock-os";
import { FrameScaleContext } from "../../mock-os/frame-context";

export interface StepProps {
  onDone: () => void;
}

export interface StepDef {
  title: string;
  titleMobile?: string;
  hint?: string;
  hintMobile?: string;
  /** Ms without success before the "Nápověda" button expands (a click, any time, shows the help and "Přeskočit krok"). */
  helpAfterMs: number;
  /** Plain practical advice: how to do it, never that something went wrong. */
  help: string;
  helpMobile?: string;
  component: ComponentType<StepProps>;
}

const TRACE_D = 120; // circle diameter, px
const TRACE_HOLD_MS = 1000;
const TRACE_RING_R = 52;
const TRACE_RING_C = 2 * Math.PI * TRACE_RING_R;

/**
 * 1. Move & hover: a slowly moving circle; keep the pointer on it for 1 s in total (leaving only
 * pauses the fill). The ring inside fills as the time adds up. Touch: keep a finger on it.
 * Keyboard: a focused circle counts as followed. Reduced motion: the circle stands still.
 */
function TraceStep({ onDone }: StepProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLButtonElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const focused = useRef(false);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let t = 0;
    let held = 0;
    const frame = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      const area = areaRef.current;
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (!area || !dot || !ring) return;
      if (!still) t += dt;
      // Figure-eight path, starting at the left edge (away from where the pointer usually rests).
      const r = area.getBoundingClientRect();
      const ax = (r.width - TRACE_D) / 2;
      const ay = (r.height - TRACE_D) / 2;
      const x = ax + ax * Math.sin(t / 2000 - Math.PI / 2);
      const y = ay + ay * Math.sin(t / 1000);
      dot.style.transform = `translate(${x}px, ${y}px)`;
      const p = pointer.current;
      const inside =
        focused.current ||
        (p !== null && Math.hypot(p.x - (r.left + x + TRACE_D / 2), p.y - (r.top + y + TRACE_D / 2)) <= TRACE_D / 2);
      if (inside) held += dt;
      const progress = Math.min(1, held / TRACE_HOLD_MS);
      ring.style.strokeDashoffset = String(TRACE_RING_C * (1 - progress));
      if (progress >= 1) return onDone(); // the circle stops, filled
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const clear = () => (pointer.current = null);
  return (
    <div
      ref={areaRef}
      onPointerMove={(e) => (pointer.current = { x: e.clientX, y: e.clientY })}
      onPointerLeave={clear}
      onPointerUp={(e) => e.pointerType !== "mouse" && clear()}
      onPointerCancel={clear}
      style={{ touchAction: "none" }}
      className="relative h-60 w-full max-w-[560px]"
    >
      <button
        ref={dotRef}
        type="button"
        aria-label="Kolečko"
        onFocus={() => (focused.current = true)}
        onBlur={() => (focused.current = false)}
        style={{ width: TRACE_D, height: TRACE_D }}
        className="absolute top-0 left-0 rounded-full border-4 border-accent bg-accent-soft"
      >
        <svg viewBox="0 0 120 120" aria-hidden className="absolute inset-0 -rotate-90">
          <circle
            ref={ringRef}
            cx="60"
            cy="60"
            r={TRACE_RING_R}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="12"
            strokeDasharray={TRACE_RING_C}
            strokeDashoffset={TRACE_RING_C}
          />
        </svg>
      </button>
    </div>
  );
}

const CARE = ["Hospitalizace", "Ambulantní", "Pohotovost"];

/** 2. Single click on a radio option. */
function RadioStep({ onDone }: StepProps) {
  return (
    <fieldset className="w-full max-w-md">
      <legend className="sr-only">Typ péče</legend>
      <div className="flex flex-col gap-4">
        {CARE.map((c) => (
          <label
            key={c}
            className="flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border-2 border-line-strong px-5 text-2xl has-checked:border-accent has-checked:bg-accent-soft"
          >
            <input type="radio" name="care" value={c} onChange={() => c === "Ambulantní" && onDone()} className="size-7 accent-accent" />
            {c}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const SYMPTOMS = ["Horečka", "Kašel", "Bolest hlavy", "Únava"];

/** 3. Multi-select: plain checkboxes, one under another. Done when exactly Horečka + Kašel. */
function CheckboxStep({ onDone }: StepProps) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const toggle = (s: string) => {
    const next = new Set(checked);
    if (next.has(s)) next.delete(s);
    else next.add(s);
    setChecked(next);
    if (next.size === 2 && next.has("Horečka") && next.has("Kašel")) onDone();
  };
  return (
    <fieldset>
      <legend className="sr-only">Příznaky</legend>
      <div className="flex flex-col gap-2">
        {SYMPTOMS.map((s) => (
          <label key={s} className="flex min-h-14 cursor-pointer items-center gap-4 text-2xl">
            <input type="checkbox" checked={checked.has(s)} onChange={() => toggle(s)} className="size-7 accent-accent" />
            {s}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const DEPARTMENTS = ["Chirurgie", "Kardiologie", "Neurologie", "Ortopedie"];

/** 4. A dropdown (native select). */
function DropdownStep({ onDone }: StepProps) {
  const [dept, setDept] = useState("");
  return (
    <label className="flex w-full max-w-80 flex-col gap-2 text-xl font-medium">
      Oddělení
      <select
        value={dept}
        onChange={(e) => {
          setDept(e.target.value);
          if (e.target.value === "Kardiologie") onDone();
        }}
        className="min-h-16 rounded-2xl border-2 border-line-strong bg-surface px-5 text-2xl focus:border-accent"
      >
        <option value="" disabled>
          Vyberte oddělení…
        </option>
        {DEPARTMENTS.map((d) => (
          <option key={d}>{d}</option>
        ))}
      </select>
    </label>
  );
}

const WARD_CODE = "4721";

/** 5. Click into the field first (no autofocus on purpose), then type. */
function TypeStep({ onDone }: StepProps) {
  const [value, setValue] = useState("");
  return (
    <label className="flex flex-col items-center gap-4 text-xl font-medium">
      Kód oddělení
      <input
        type="text"
        inputMode="numeric"
        maxLength={4}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          if (e.target.value.replace(/\s/g, "") === WARD_CODE) onDone();
        }}
        className="h-24 w-full max-w-72 rounded-2xl border-2 border-line-strong bg-surface text-center text-5xl font-semibold tracking-[0.3em] focus:border-accent focus:ring-4 focus:ring-accent/20 focus:outline-none"
      />
    </label>
  );
}

const DOC_LINES = ["Propouštěcí zpráva", "Pacient: Jan Vzorový", "Oddělení: Interna", "Diagnóza: zápal plic", "Léčba: antibiotika", "Kontrola za 14 dní"];

/** 6. Scroll inside a box to find the badge, then drag it (or tap it, then the slot) onto the slot. */
function DragStep({ onDone }: StepProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [placed, setPlaced] = useState(false);
  const setFrame = (node: HTMLDivElement | null) => {
    ref.current = node;
    setEl(node);
  };
  const onDrop = (item: string, zone: string) => {
    if (item === "sign" && zone === "slot" && !placed) {
      setPlaced(true);
      onDone();
    }
  };
  return (
    <FrameScaleContext.Provider value={{ scale: 1, frameRef: ref, frame: el }}>
      <div ref={setFrame} className="relative flex w-full flex-wrap items-center justify-center gap-4 sm:gap-8">
        <DragDropProvider onDrop={onDrop} disabled={placed}>
          <div tabIndex={0} aria-label="Dokument" className="h-48 w-full max-w-72 overflow-y-auto rounded-2xl border-2 border-line-strong p-4 sm:h-60 sm:p-5">
            {DOC_LINES.map((l) => (
              <p key={l} className="py-3 text-xl">
                {l}
              </p>
            ))}
            <div className="py-4">
              {!placed && (
                <Draggable id="sign">
                  <span className="inline-flex min-h-14 items-center rounded-2xl bg-accent px-6 text-xl font-semibold text-white">✍ Podepsat</span>
                </Draggable>
              )}
            </div>
          </div>
          <DropZone id="slot">
            <div
              className={`flex h-28 w-full min-w-52 max-w-60 items-center justify-center rounded-2xl border-4 border-dashed text-xl sm:h-36 ${
                placed ? "border-ok bg-ok-soft" : "border-line-strong text-ink-muted"
              }`}
            >
              {placed ? (
                <span className="inline-flex min-h-14 items-center rounded-2xl bg-accent px-6 text-xl font-semibold text-white">✍ Podepsat</span>
              ) : (
                "Prázdné místo"
              )}
            </div>
          </DropZone>
        </DragDropProvider>
      </div>
    </FrameScaleContext.Provider>
  );
}

export const STAGE1_STEPS: StepDef[] = [
  {
    title: "Najeďte myší na kolečko a držte ji na něm.",
    titleMobile: "Klepněte na kolečko a držte na něm prst.",
    hint: "Kolečko se pomalu pohybuje. Vydržte, dokud se nevyplní.",
    helpAfterMs: 1_000,
    help: "Posuňte myš tak, aby byla šipka uvnitř kolečka, a pomalu ji veďte za ním. Když na chvíli uhnete, nevadí, kolečko se plní dál.",
    helpMobile: "Klepněte prstem na kolečko a držte ho na něm, dokud se nevyplní. Když na chvíli uhnete, nevadí, kolečko se plní dál.",
    component: TraceStep,
  },
  {
    title: "Vyberte možnost Ambulantní.",
    helpAfterMs: 1_000,
    help: "Klepněte na kroužek vedle slova Ambulantní. Stačí klepnout i na samotné slovo.",
    component: RadioStep,
  },
  {
    title: "Zaškrtněte Horečka a Kašel.",
    helpAfterMs: 1_000,
    help: "Klepněte na čtvereček vedle slova Horečka a potom vedle slova Kašel. Objeví se v nich fajfka. Dalším klepnutím ji zase zrušíte.",
    component: CheckboxStep,
  },
  {
    title: "Vyberte oddělení Kardiologie.",
    hint: "Klepněte na seznam a vyberte z nabídky.",
    helpAfterMs: 1_000,
    help: "Klepněte na políčko „Vyberte oddělení…“. Otevře se nabídka a v ní klepněte na Kardiologie.",
    component: DropdownStep,
  },
  {
    title: `Klepněte do políčka a napište kód ${WARD_CODE}.`,
    helpAfterMs: 1_000,
    help: `Nejdřív klepněte doprostřed bílého políčka. Až v něm bliká svislá čárka, napište na klávesnici ${WARD_CODE}.`,
    component: TypeStep,
  },
  {
    title: "V rámečku najděte štítek Podepsat.",
    hint: "Posuňte text v rámečku dolů a přetáhněte štítek na prázdné místo.",
    hintMobile: "Posuňte text dolů, klepněte na štítek a pak na prázdné místo.",
    helpAfterMs: 1_000,
    help: "Najeďte myší na text v rámečku a otočte kolečkem myši (nebo text posuňte prstem). Štítek je úplně dole. Klepněte na něj a potom na prázdné místo.",
    helpMobile: "Posuňte text v rámečku prstem nahoru, aby byl vidět konec. Štítek Podepsat je úplně dole. Klepněte na něj a potom na prázdné místo.",
    component: DragStep,
  },
];
