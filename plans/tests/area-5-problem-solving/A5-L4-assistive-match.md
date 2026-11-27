# A5-L4-assistive-match — Set up workstations for colleagues' needs

| Field | Value |
|---|---|
| ID / folder | `A5-L4-assistive-match` → `web/src/assessment/tests/a5-l4-assistive-match/` |
| Area · level | 5 Problem solving · L4 Highly advanced |
| Competences | primary `5.2` (CS5.2.12 "assess complex needs of individuals to identify and/or design tailored digital solutions"; LO5.2.16); secondary `5.4` (CS5.4.09 support others), `1.2` (AI translation needs checking) |
| K/S/A · AI label | skill · **explicit** (AI translation option) |
| Time limit · pass time | 30 s · 25 s (three short profiles) |
| Completion | button („Hotovo“) |
| Variants | 3 |
| Kit components | `Screen`, `DndProvider`/`Draggable`/`DropZone`, profile cards |
| Effort | M |

## Why this test
NIS "super-users" will help colleagues who struggle for very different reasons. The highly advanced skill is matching a person's specific need to the right tool, and knowing a tool's limits (e.g. AI translation of clinical text must be checked).

## Scenario and screen
Three colleague profile cards (top), each with a drop area for up to 2 tools. A tool palette (bottom) with 7 tool tiles.

Variant 0 profiles:
- **Sestra Hana**: „Po úrazu pravé ruky píšu levou, pomalu.“ *(After an injury to my right hand I type with my left, slowly.)*
- **MUDr. Ahmed**: „Čeština je můj druhý jazyk, dlouhé texty v NIS čtu pomalu.“ *(Czech is my second language; I read long NIS texts slowly.)*
- **Pan Josef (archiv)**: „Mám slabý zrak, ani zvětšené písmo nestačí.“ *(I have low vision, even enlarged text is not enough.)*

Tools and key:
| Tool | Hana | Ahmed | Josef |
|---|---|---|---|
| Diktování (řeč na text) | ✔ | | |
| Textové šablony a zkratky | ✔ | | |
| AI překlad s kontrolou odborných termínů | | ✔ | |
| Automatický AI překlad všeho, bez kontroly | | ✘ wrong (unchecked clinical translation) | |
| Čtečka obrazovky (předčítání) | | (✔ acceptable: listening can help) | ✔ |
| Lupa / zvětšení obrazovky | | | ✔ |
| Tmavý režim | | | (neutral) |

## Instruction (Czech)
> „Pomozte třem kolegům. Každému přiřaďte jeden nebo dva nástroje, které mu nejvíc pomohou.“ *(Help three colleagues. Give each one or two tools that help them most.)*

## Interaction
Drag a tool onto a profile (a tool can be given to several profiles: tiles are copied, not moved). Click-to-pick + click-to-drop alternative. × on an assigned tool removes it. Max 2 per profile (a third drop replaces the oldest, with a short shake animation).

## Variants
| Variant | Profiles (needs) |
|---|---|
| 0 | one-handed typing · second language · low vision |
| 1 | hearing impairment (video training without subtitles) · dyslexia · tremor (precise clicking is hard) |
| 2 | colour vision deficiency (red/green flags in NIS) · migraine from bright screens · new employee overwhelmed by notifications |

Each variant has 7 tools: at least one correct per profile, one "plausible but wrong" (like unchecked AI translation), one neutral.

## Scoring (`score.ts`)
Per profile: `1` if at least one keyed-correct tool is assigned and no wrong tool; `0.5` if a correct tool **and** a wrong tool; `0` otherwise.
`score = sum / 3`.
No critical errors (no single choice here harms anyone immediately).

| Behaviour | score |
|---|---|
| a correct tool for all three, nothing wrong | 1.0 |
| two profiles right, third empty | 0.67 → ok |
| all right but gave Ahmed the unchecked AI translation too | 0.83 → pass if fast |
| tools assigned randomly | typically < 0.5 → fail |

`details`: `{ assignments, perProfileScore }`.

## Acceptance checklist
- [ ] Copy-on-drag palette works; max 2 per profile enforced.
- [ ] Profiles are written respectfully (review the Czech wording with someone from HR or the ward).
- [ ] `score.test.ts` covers each row.
