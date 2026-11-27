# Hack jak Brno 2026 — team repo

48-hour healthcare hackathon at FN u sv. Anny, Brno, **Fri 27. 11. 13:00 → Sun 29. 11. results**. Several teammates, each with their own Claude session, push to this one repo. Event facts, the InterSystems side challenge and its starter kit are in `docs/hackathon.md`.

**What we build is defined in `docs/challenge.md`.** Read it before any implementation work. While its status says NOT CHOSEN YET, help the team choose, and record the choice there first.

## Working principles

- **Demo first.** The jury sees a demo and a pitch, not the codebase. Build a thin end-to-end *tracer bullet* (input → processing → visible result) first, then deepen. A half-built layer the demo never touches earns nothing.
- **Cut scope out loud.** When something gets dropped, log it as a decision note with the reason (see below). Cut features are good pitch material ("we chose X over Y because…").
- **Synthetic data only** in the repo (Synthea, generated, or anonymised data the organizers provide). Secrets go in `.env`, which is git-ignored.
- **Keep `## How to run` in `docs/challenge.md` working.** It is how teammates and `/judge` start the demo.
- **Small commits, pull often.** Commit docs together with the code they describe. Commit message: `<area>: <what>` (e.g. `api: FHIR patient import`).

## Documentation system

Logs are short and *reasoned*: each entry says what happened, **why**, and what comes next. A reader should understand the project's trajectory and the reasoning behind it without reading code. These logs feed the reviews and the final pitch.

| Where | What | Who writes |
|---|---|---|
| `docs/challenge.md` | Chosen challenge, official criteria, scope, how to run | Anyone; keep it current |
| `docs/progress/` | Progress entries: what got done in a work chunk | Every teammate / Claude session |
| `docs/notes/` | Decisions, research findings, dead ends, ideas | Every teammate / Claude session |
| `docs/reviews/` | Judge reviews + `scoreboard.md` score trend | `/judge` only |
| `docs/pitch.md` | Living pitch draft and evidence bank | Anyone; whole team before the pitch |

### File naming (prevents merge conflicts)

One file per entry, never a shared append-log: `YYYY-MM-DD-HHMM-<author>-<slug>.md`, e.g. `docs/progress/2026-11-27-1840-filip-fhir-import.md`. Get the timestamp with `date +%Y-%m-%d-%H%M`, author = the teammate's first name in lowercase. Entries are append-only history: to correct an entry, write a new one that references it.

### When Claude writes a log

- **Progress entry:** at the end of each meaningful work chunk (a feature working, a bug fixed, an integration done), before switching tasks, and when the teammate says they are stopping. Draft it yourself from the session, show it to the teammate in one block, and save it. Aim for 5–15 lines.
- **Note:** whenever a choice between real alternatives is made (library, data model, architecture, scope cut), when research produces a finding (API limits, data shape, what a clinician said), or when an approach is abandoned (a *dead end*, with why — this saves teammates from repeating it).

### Progress template

```markdown
# <short title>
**Who:** <name> · **When:** <YYYY-MM-DD HH:MM> · **Area:** <frontend|backend|data|ai|pitch|infra>

**Done:** <what now works, observable — "POST /patients imports a Synthea bundle">
**Why this way:** <reasoning, or link to the note with the decision>
**Blockers / risks:** <or "none">
**Next:** <the next concrete step>
**Pitch angle:** <optional — a fact or story worth saying on stage>
```

### Note template

```markdown
# <title>
**Who:** <name> · **When:** <YYYY-MM-DD HH:MM> · **Type:** <decision|research|dead-end|idea>

**Context:** <what question came up>
**Options:** <alternatives considered, one line each with its trade-off>
**Outcome:** <what we chose or learned, and the reason>
**Consequences:** <what this changes or rules out, follow-ups>
**Pitch angle:** <optional>
```

## Reviews: `/judge`

`/judge [focus]` runs a simulated jury review of the current state. It scores against the criteria in `docs/challenge.md`, compares with the previous review, and writes `docs/reviews/review-NN-….md` plus a row in `docs/reviews/scoreboard.md`. Run it at checkpoints: after the first tracer bullet works (Fri night), Sat midday, Sat night, and Sun morning before the pitch freeze. Work through the top action items before the next run. The judge only reviews; fixes happen in normal sessions.
