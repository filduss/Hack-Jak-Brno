# Admin sign-in through Microsoft Entra ID, access managed by hospital IT
**Who:** Filip · **When:** 2026-11-28 14:10 · **Type:** decision

**Context:** `/admin` had one shared password. FN Brno uses Microsoft 365, so staff have Microsoft Entra ID accounts. Only a few people (managers, the NIS project team) may see the aggregates. Who grants that access, and do we need our own user management?

**Options:**
- Our own admin user list and "manage admins" screen: more code, a second place to remove people who leave, and we would store names.
- Entra *group* claims: group IDs in the token, breaks for people in many groups ("overage"), and the app would have to know group GUIDs.
- **Entra *app role* `Admin`, assigned by hospital IT to people or a group, plus "Assignment required = Yes"** (chosen): access is granted and taken away where the hospital already manages accounts, so a leaver loses access automatically. Two locks: Entra refuses unassigned people, and the app checks the role again.
- Auth.js vs `openid-client`: Auth.js is a larger framework; `openid-client` (pinned 6.8.9, by the author of `jose`) does exactly the OIDC code flow + PKCE and keeps dependencies minimal (NIS2).

**Outcome:** Entra ID when `ENTRA_TENANT_ID/CLIENT_ID/CLIENT_SECRET` are set; otherwise the old shared password (local dev and the jury demo keep working). When Entra is on, the password is off so it cannot be a back door. No admin screen in Myška.

**Privacy:** scope `openid` only, so the token has no name or e-mail; we read only the `roles` claim and store nothing about the person. The admin cookie is "admin until <time>" signed with the client secret: 8 h max, gone when the browser closes. `prompt=login` makes every sign-in ask for the password, because hospital PCs are shared and a silent Microsoft sign-in would let the next person in. Errors are logged without tokens or claims. `/privacy` (for participants) needs no change: nothing new is stored.

**Consequences:** FN Brno IT has to do the one-time registration (steps in `web/README.md` → Admin sign-in with Microsoft Entra ID) and remember the client secret expiry. Not tested against a real tenant yet: verified the authorize URL against a live Microsoft discovery document and that a forged callback is rejected. Next: a free test tenant to try the whole round trip.

**Pitch angle:** "Access to the management view is granted by your IT in Microsoft, like any other hospital app. We don't keep a list of managers, and even we don't know who signed in."
