# Hack jak Brno 2026 — team repo

48-hour healthcare hackathon at FN u sv. Anny, Brno, **Fri 27. 11. 13:00 → Sun 29. 11. results**. Several teammates, each with their own Claude session, push to this one repo. Event facts, the InterSystems side challenge and its starter kit are in `docs/hackathon.md`.

**What we build is defined in `docs/challenge.md`.** Read it before any implementation work. While its status says NOT CHOSEN YET, help the team choose, and record the choice there first.

## Working principles

- **Demo first.** The jury sees a demo and a pitch, not the codebase. Build a thin end-to-end *tracer bullet* (input → processing → visible result) first, then deepen. A half-built layer the demo never touches earns nothing.
- **Cut scope out loud.** When something gets dropped, log it as a decision note with the reason (see below). Cut features are good pitch material ("we chose X over Y because…").
- **Synthetic data only** in the repo (Synthea, generated, or anonymised data the organizers provide). Secrets go in `.env`, which is git-ignored.
- **Keep `## How to run` in `docs/challenge.md` working.** It is how teammates and `/judge` start the demo.
- **Small commits, pull often.** Commit docs together with the code they describe. Commit message: `<area>: <what>` (e.g. `api: FHIR patient import`).

## Privacy and EU law (everyone follows this)

Baseline rules until Filip's in-depth review (GDPR, AI Act, accessibility). When unsure, choose the option that stores less.

- **Pseudonymous, not anonymous.** A participant is only a random access code (`Participant.code`). Whoever hands out codes could link them to people, so under GDPR this is still personal data (Recital 26). Never store who received which code, anywhere. Say "pseudonymous" in docs and pitch; the UI may say "nobody sees your results under your name".
- **Data minimisation (Art. 5).** Store only: code, workplace, task outcomes, timestamps. No names, e-mails, personal numbers, IP addresses, user agents, free-text answers, analytics or session recordings. A new stored field needs a purpose written in a decision note.
- **Purpose limitation.** Screening and training guidance only. Results must never feed performance reviews, HR decisions or rankings of people.
- **Management sees aggregates only.** Per workplace, hidden below `MIN_GROUP_SIZE` (5, in `web/src/lib/config.ts`), and the exact small count is not shown either. No per-person view, list or timing in admin, ever.
- **Shared hospital computers.** Session cookie without expiry (gone when the browser closes), an "Odejít" button on every signed-in screen. Only strictly necessary cookies, so no consent banner is needed (ePrivacy Art. 5(3)). No third-party scripts, CDNs, web fonts or trackers.
- **AI Act.** AI that evaluates workers' performance or behaviour is high-risk (Annex III, point 4). Scoring is a plain, explainable rule (`web/src/assessment/scoring.ts`); keep it that way. Anyone who wants an LLM to judge answers or profile employees raises it with the team first.
- **Transparency.** `/privacy` must stay true to what the code does; update it in the same commit that adds data. Still TODO from FN Brno: controller, DPO contact, legal basis, retention period.
- **Accessibility is law here.** FN Brno is a public body: Web Accessibility Directive 2016/2102 (CZ: zákon 99/2019 Sb.) means WCAG 2.1 AA.
- **Hosting.** Real data only on EU or hospital infrastructure. The repo and demo use synthetic data only.

## UI principles

Users are hospital staff of every age, including people who have never used a computer. Apple HIG spirit: clarity, deference (content first, chrome recedes), calm.

- **Minimalist.** One screen = one heading, one short line, one main action. One primary button per screen.
- **Big and readable.** 18 px base font, buttons and inputs ≥ 56 px tall, touch targets ≥ 44 px, WCAG AA contrast.
- **Plain Czech, formal "vy", no IT jargon.** Never "failed", "špatně" or anything shaming; an error says how to fix it.
- **Welcoming, not childish. No gamification:** no points, badges, streaks, leaderboards, confetti or mascots (decided 2026-11-27; the assessment-designer agent's P12 still lists badges, so this rule wins). A progress bar is orientation and is fine. No visible countdowns.
- **Every drag has a tap and keyboard alternative**, and meaning never relies on colour alone.
- **Use the tokens and parts that exist:** colours only from `web/src/app/globals.css`, building blocks from `web/src/components/ui.tsx`. Light theme only for now.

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
