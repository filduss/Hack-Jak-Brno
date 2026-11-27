# Judge rubric

## Which criteria

1. If `docs/challenge.md` lists **official judging criteria**, use exactly those, with their weights (split equally if no weights are given). Map each one to the closest anchor set below.
2. Otherwise use the **default criteria**. They are built from the InterSystems criteria (the only published ones for this event) plus what a hackathon demo jury rewards.

| Default criterion | Weight | Core question |
|---|---|---|
| Problem & real-world impact | 25 % | Is it a real, specific healthcare problem, and would solving it matter to the target user? |
| Innovation | 20 % | Is it more than an obvious chatbot or CRUD app? Is there a new insight, or a clever use of data or AI? |
| Technical execution & coherence | 20 % | Does it work, and are the data model and architecture sound and fit for purpose? |
| Demo & completeness | 20 % | Does the end-to-end demo flow run reliably today, from a clean start? |
| Pitch, clarity & MVP path | 15 % | Can the jury grasp it in 3 minutes? Is there a believable next step (pilot, customer, funding)? |

## Score anchors (1–10)

| Score | Meaning |
|---|---|
| 1–2 | Absent or broken. Nothing observable. |
| 3–4 | Weak: present only as an intention or a stub; a juror would see it as a gap. |
| 5–6 | Adequate: exists and partly works, but generic or unconvincing. Most hackathon projects end here. |
| 7–8 | Strong: works, convincing, with specific evidence. Would place in the top third. |
| 9–10 | Winning: a juror would remember it and argue for it. Rare; justify it explicitly. |

**Calibration rules**

- A score of 7 or higher needs evidence you **observed**: you ran it, read the code, or saw the data. Claims in docs alone cap at 6.
- Score the state *today*, as if the pitch were now. Put trajectory (it is clearly heading somewhere good) in the verdict, not in the score.
- Innovation is relative to the field: "LLM summarises patient records" is a 4–5 at a 2026 healthcare hackathon unless something specific lifts it.
- Impact without a named user and a concrete workflow moment caps at 5.

## Clinician red-flag checklist

Mark each one ✅ handled / ⚠️ partly / ❌ ignored / — not applicable. Each ❌ that is applicable costs at least 1 point on Problem & impact or Technical execution, and becomes a jury question.

- **Patient safety:** what happens when the AI or the logic is wrong? Is there a human in the loop for clinical decisions?
- **Workflow fit:** does it fit how staff actually work (time, devices, existing hospital systems such as the NIS, FHIR/HL7 interfaces)?
- **Data privacy:** GDPR, only synthetic or anonymised data in the repo, no patient data sent to external AI APIs without a stated basis.
- **Regulation awareness:** if it influences diagnosis or treatment, the team knows it may be software as a medical device (EU MDR) and has a line about it.
- **Explainability:** can a clinician see *why* the system suggests what it suggests?

## InterSystems side challenge (score only if the team targets it)

Equal weights, 1–10 with the same anchors: **Innovation · Real-world impact · Use of InterSystems technology** (IRIS for Health, FHIR server, Vector Search, agents — used for a real reason, not bolted on) **· Technical coherence** (data model + architecture). Prizes: 1,000 / 500 EUR.
