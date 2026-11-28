# App renamed to Myška, mouse logo
**Who:** Filip · **When:** 2026-11-28 10:22 · **Area:** frontend

**Done:** The app is called **Myška** everywhere a user sees a name: browser tab titles, the top bar on signed-in screens, the admin bar, and the home screen (logo + name above "Dobrý den"). New favicon `web/src/app/icon.svg` (mouse from SVG Repo, cleaned of the svgrepo wrapper, recoloured to our accent `#0e6e67`), `apple-icon.png` rendered from it on the canvas colour, default Next.js `favicon.ico` removed. The logo in pages is `/myska.svg` with empty `alt` (decorative, the name sits next to it as text).
**Why this way:** SVG stays sharp at every size and matches the accent token exactly. Served from our own origin, so no third-party request. "Digital Ready" stays only as the official challenge name in docs; dev admin password `digitalready` is unchanged so nobody's local setup breaks.
**Blockers / risks:** none
**Next:** use the name in `docs/pitch.md` once the pitch draft gets a title.
**Pitch angle:** "Myška" = the computer mouse, the first thing a newcomer to computers has to master, and a friendly, non-technical Czech word that fits staff who have never used a PC.
