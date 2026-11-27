# A3-L2-structured-handover — Fill a structured template from loose notes

| Field | Value |
|---|---|
| ID / folder | `A3-L2-structured-handover` → `web/src/assessment/tests/a3-l2-structured-handover/` |
| Area · level | 3 Content creation · L2 Intermediate |
| Competences | primary `3.2` (CS3.2.06 "adjust or integrate digital content to meet format, structure and audience requirements"; LO3.2.12); secondary `2.1` (structured communication) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 25 s (four snippets to read) |
| Completion | auto (800 ms after all four fields are filled, like A2-L2) |
| Variants | 3 per role skin (see below) |
| Kit components | `Screen`, `NisWindow`, `DndProvider`/`Draggable`/`DropZone` |
| Effort | S–M |

## Why this test
The NIS will push free-text information into structured forms. Clinicians already know **SBAR** (Situation, Background, Assessment, Recommendation), the standard structure for handovers. Placing information into the right structured field shows the user can re-shape content for a format.

## Scenario and screen
Left: "Schránka" (clipboard) panel with 4 text snippets in shuffled order. Right: a form "Předání služby (SBAR)" with 4 labelled drop fields, each with a one-line hint:
- **S – Situace** „Co se děje teď?“
- **B – Background (anamnéza)** „Co je důležité z předchozího?“
- **A – Zhodnocení** „Co si o tom myslím?“
- **R – Doporučení** „Co od tebe potřebuji?“

Variant 0 snippets (clinical skin):
- S: „Pan K., 78 let, od rána zmatený, saturace 89 %.“
- B: „3. den hospitalizace pro zápal plic, diabetik na inzulinu.“
- A: „Suspektní zhoršení dechu, možná i hypoglykémie.“
- R: „Prosím o kontrolu lékařem do 30 minut a změření glykémie.“

## Role skins
The structure skill is the same; the content changes so non-clinicians are not tested on clinical knowledge:
- `nurse`, `doctor`: SBAR handover (above).
- `admin`, `other`: meeting-minutes template **Téma / Co zaznělo / Rozhodnutí / Úkol a termín** with snippets from a NIS rollout meeting (e.g. „Úkol: Jana připraví seznam uživatelů do pátku.“).

`instructionFor(variant, role)` returns the matching instruction.

## Instruction (Czech)
- Clinical: „Vložte poznámky do správných polí formuláře SBAR.“ *(Put the notes into the right SBAR fields.)*
- Admin: „Vložte poznámky do správných částí zápisu z porady.“ *(Put the notes into the right parts of the meeting minutes.)*

## Interaction
Drag snippet → field (occupied field swaps). Click-to-pick then click-to-drop alternative; dnd-kit keyboard sensor.

## Variants
3 clinical + 3 admin content sets. In every set, each snippet clearly belongs to one field, but two snippets share vocabulary to avoid pure keyword matching (e.g. "glykémie" appears in both A and R).

## Scoring (`score.ts`)
`score = correctFields / 4`. No critical errors.
Expected: 4/4 fast → pass; 3/4 is impossible (a single swap gives 2/4 = 0.5 → ok); 0–1/4 → fail.

`details`: `{ placement, correct, skin: "clinical" | "admin" }`.

## Acceptance checklist
- [ ] Role skin switches content and instruction; difficulty and layout identical.
- [ ] A clinician mentor approves the SBAR snippets.
- [ ] `score.test.ts` covers 4/4, one swap, all wrong, partially filled at time-out.
