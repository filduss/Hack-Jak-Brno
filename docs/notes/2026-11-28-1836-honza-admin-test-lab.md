# Admin test lab: every test, repeatable, with the hidden points visible
**Who:** honza · **When:** 2026-11-28 18:36 · **Type:** decision

**Context:** The team needs to try every test again and again, and see the hidden numbers (points left, time, help, wrong tries) while tuning, on the live demo too. The existing sandboxes (`/assessment/dev`, `/assessment/dev/run`) are blocked in production and sit outside admin.
**Options:**
- Lift the `NODE_ENV` block on `/assessment/dev`: anyone with the URL would get a dev tool on the public demo.
- Practice round in the database: tries would be stored and could leak into aggregates.
- Admin page that runs the real `TestFrame` in the browser with callbacks only: nothing is sent, behind the admin login.
**Outcome:** The third option. `/admin/tests` lists Level 0 and the 20 area tests by area; `/admin/tests/[id]` plays one test full screen with variant, position group, and computer or phone layout (a 390 × 844 preview on a computer). The bar above the test shows points left, active time, seconds left to still pass, help (−30) and further tries; the end shows the outcome, end reason and the full result JSON. "Zkusit znovu", "Další varianta" and "Další test" restart it.
**Consequences:** No server action, no DB write, so no change to `/privacy` and nothing counts in a round. `TestFrame` got a `hideLeave` prop because the participant's "Odejít" would end a participant session in the same browser. The points bar uses `onDevTick`, so the hidden numbers still reach only this team-only page and the dev pages. A full adaptive run in admin (like `/assessment/dev/run`) is not included yet.
