# Hack jak Brno 2026 — event facts

Scraped 2026-11-27 from https://www.hackjakbrno.cz/ (single landing page) and the InterSystems brief. Anything marked **not stated** must be confirmed on site with organizers and then filled in here.

## Basics

- **What:** "Celostátní zdravotnický hackathon" (national healthcare hackathon). Tagline: "48 hodin. Jedno Brno."
- **When:** Fri 27. 11. 2026, 13:00 → Sun 29. 11. 2026, announcement of results ("nedělní vyhlášení"). Pre-event conference *BioTech jak Brno* on 26. 11.
- **Where:** Fakultní nemocnice u sv. Anny v Brně (St. Anne's University Hospital), Pekařská 664/53, Brno. Onsite, 3 days. Food and coffee provided; sleep is up to the team.
- **Challenges:** 13 zadání (challenges) from challenge owners (zadavatelé), mostly hospitals. 2026 texts are presented on site, not on the web.
- **People on site:** mentors from medicine and development (present the whole 48 h), challenge owners, jury (porota).
- **Contact:** info@ceehacks.com (site run by Insane Business Ideas s.r.o.).
- **Prizes:** main prizes exist, amounts not stated ("Vyhrát se dá. Ale to není ten důvod.").

## Not stated on the web (confirm on site → copy into `docs/challenge.md`)

- Team size, submission deadline and format, pitch length, judging criteria and weights, jury names, IP / licence rules, schedule beyond Fri 13:00 start.

## Schedule (known items only)

| When | What |
|---|---|
| Fri 13:00 | Start |
| Fri (after challenges) 15:45 | InterSystems challenge brief — Ondřej Hoferek |
| Sun | Results announcement |

## InterSystems side challenge (can be combined with ANY main challenge)

Source: https://developer.intersystems.com/intersystems-challenge-at-hack-jak-brno-2026/

- **Name:** "Best Use of InterSystems Technology for AI and Interoperability".
- **Brief:** build an innovative solution using InterSystems IRIS for Health, InterSystems FHIR server, GenAI (IRIS Vector Search), agentic approaches, ML, or a combination.
- **Judging criteria (no weights stated):** Innovation · Real-world impact · Use of InterSystems technology · Technical coherence.
- **They look for:** clearly defined healthcare problem; smart use of AI (vector search, agents, ML) and/or HL7 FHIR; well-designed data model and architecture; realistic path to MVP/startup; clear explanation of impact.
- **Prizes:** 1st 1,000 EUR, 2nd 500 EUR — on top of main prizes.
- **Mentors:** InterSystems tech mentors available 24/7.
- **Data:** "Each participating hospital will provide datasets for its challenges where needed", loadable into the IRIS kit.
- **Starter kit:** https://github.com/intersystems-community/FHIR-AI-Hackathon-Kit
  - Agents tutorial: `Tutorials/5-ai/5.1-agents-and-tools.ipynb` (branch V2)
  - MCP server tutorial: `Tutorials/5-ai/5.2-mcp-server.ipynb` (branch V2)
  - Synthetic FHIR data (Synthea): `Additional-demos/Making-synthetic-fhir-data.md`
- **Learning:** kit walkthrough video https://youtu.be/_4qqv3vflRg
- **Later:** InterSystems for Startups (grants, incubator) — https://startup.intersystems.com/ — useful "path to MVP" line for the pitch.
